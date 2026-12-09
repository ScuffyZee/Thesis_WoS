<?php

namespace App\Http\Controllers;

use App\Models\InventoryAssignment;
use App\Models\InventoryItem;
use App\Models\InventoryPeripheral;
use App\Services\CloudinaryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    // ─── Index ────────────────────────────────────────────────────────────────

    public function index(Request $request): Response
    {
        $search         = $request->input('search');
        $campus         = $request->input('campus');
        $classification = $request->input('classification');
        $status         = $request->input('status');
        $condition      = $request->input('condition');
        $perPage        = (int) $request->input('per_page', 15);

        $items = InventoryItem::query()
            ->campus($campus)
            ->classification($classification)
            ->status($status)
            ->condition($condition)
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('asset_name',   'like', "%{$search}%")
                        ->orWhere('asset_number', 'like', "%{$search}%")
                        ->orWhere('category',     'like', "%{$search}%")
                        ->orWhere('brand_model',  'like', "%{$search}%")
                        ->orWhere('received_by',  'like', "%{$search}%");
                });
            })
            ->orderBy('asset_name')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('miso-inventory/index', [
            'items'           => $items,
            'filters'         => $request->only(['search', 'campus', 'classification', 'status', 'condition', 'per_page']),
            'campuses'        => $this->campuses(),
            'classifications' => $this->classifications(),
            'statuses'        => $this->statuses(),
            'conditions'      => $this->conditions(),
        ]);
    }

    // ─── Create form ──────────────────────────────────────────────────────────

    public function create(): Response
    {
        return Inertia::render('miso-inventory/create', [
            'campuses'        => $this->campuses(),
            'departments'     => $this->departments(),
            'classifications' => $this->classifications(),
            'categories'      => $this->categories(),
            'statuses'        => $this->statuses(),
            'conditions'      => $this->conditions(),
            'nextAssetNumber' => InventoryItem::generateAssetNumber(),
        ]);
    }

    // ─── Store ────────────────────────────────────────────────────────────────

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'asset_name'        => ['required', 'string', 'max:255'],
            'asset_number'      => ['required', 'string', 'max:100', 'unique:inventory_items,asset_number'],
            'classification'    => ['required', 'in:hardware,software,furniture,other'],
            'category'          => ['nullable', 'string', 'max:100'],
            'brand_model'       => ['nullable', 'string', 'max:255'],
            'quantity'          => ['required', 'integer', 'min:1'],
            'campus'            => ['nullable', 'string', 'max:100'],
            'office_department' => ['nullable', 'string', 'max:255'],
            'status'            => ['required', 'in:active,inactive,disposed,lost'],
            'condition'         => ['required', 'in:working,for_repair,defective,for_disposal'],
            'serial_number'     => ['nullable', 'string', 'max:255'],
            'spec_os'           => ['nullable', 'string', 'max:255'],
            'spec_cpu'          => ['nullable', 'string', 'max:255'],
            'spec_ram'          => ['nullable', 'string', 'max:255'],
            'spec_motherboard'  => ['nullable', 'string', 'max:255'],
            'spec_graphics'     => ['nullable', 'string', 'max:255'],
            'spec_storage'      => ['nullable', 'string', 'max:255'],
            'spec_keyboard'     => ['nullable', 'string', 'max:100'],
            'spec_mouse'        => ['nullable', 'string', 'max:100'],
            'acquisition_date'  => ['nullable', 'date'],
            'purchase_cost'     => ['nullable', 'numeric', 'min:0'],
            'warranty_deadline' => ['nullable', 'date'],
            'received_by'       => ['nullable', 'string', 'max:255'],
            'custodian'         => ['nullable', 'string', 'max:255'],
            'supplier_vendor'   => ['nullable', 'string', 'max:255'],
            'software_licenses' => ['nullable', 'string'],
            'image'             => ['nullable', 'image', 'max:5120'],
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            $validated['image_url'] = (new CloudinaryService())->upload(
                $request->file('image'),
                'wos/inventory'
            );
        }
        unset($validated['image']);

        $item = InventoryItem::create($validated);

        // Create initial assignment history if received_by is set
        if (! empty($validated['received_by'])) {
            InventoryAssignment::create([
                'inventory_item_id' => $item->id,
                'recipient_name'    => $validated['received_by'],
                'assigned_by'       => auth()->user()?->name,
                'assigned_at'       => now(),
            ]);
        }

        return redirect()->route('inventory.show', $item)
            ->with('success', 'Asset added to inventory.');
    }

    // ─── Show ─────────────────────────────────────────────────────────────────

    public function show(InventoryItem $inventoryItem): Response
    {
        $inventoryItem->load(['peripherals', 'assignments']);

        return Inertia::render('miso-inventory/show', [
            'item'        => $inventoryItem,
            'peripherals' => $inventoryItem->peripherals,
            'assignments' => $inventoryItem->assignments,
            'conditions'  => $this->conditions(),
            'allItems'    => InventoryItem::orderBy('asset_name')
                                ->get(['id', 'asset_name', 'asset_number', 'category']),
        ]);
    }

    // ─── Edit form ────────────────────────────────────────────────────────────

    public function edit(InventoryItem $inventoryItem): Response
    {
        return Inertia::render('miso-inventory/create', [
            'item'            => $inventoryItem,
            'campuses'        => $this->campuses(),
            'departments'     => $this->departments(),
            'classifications' => $this->classifications(),
            'categories'      => $this->categories(),
            'statuses'        => $this->statuses(),
            'conditions'      => $this->conditions(),
            'nextAssetNumber' => $inventoryItem->asset_number,
        ]);
    }

    // ─── Update ───────────────────────────────────────────────────────────────

    public function update(Request $request, InventoryItem $inventoryItem): RedirectResponse
    {
        $validated = $request->validate([
            'asset_name'        => ['required', 'string', 'max:255'],
            'asset_number'      => ['required', 'string', 'max:100', "unique:inventory_items,asset_number,{$inventoryItem->id}"],
            'classification'    => ['required', 'in:hardware,software,furniture,other'],
            'category'          => ['nullable', 'string', 'max:100'],
            'brand_model'       => ['nullable', 'string', 'max:255'],
            'quantity'          => ['required', 'integer', 'min:1'],
            'campus'            => ['nullable', 'string', 'max:100'],
            'office_department' => ['nullable', 'string', 'max:255'],
            'status'            => ['required', 'in:active,inactive,disposed,lost'],
            'condition'         => ['required', 'in:working,for_repair,defective,for_disposal'],
            'serial_number'     => ['nullable', 'string', 'max:255'],
            'spec_os'           => ['nullable', 'string', 'max:255'],
            'spec_cpu'          => ['nullable', 'string', 'max:255'],
            'spec_ram'          => ['nullable', 'string', 'max:255'],
            'spec_motherboard'  => ['nullable', 'string', 'max:255'],
            'spec_graphics'     => ['nullable', 'string', 'max:255'],
            'spec_storage'      => ['nullable', 'string', 'max:255'],
            'spec_keyboard'     => ['nullable', 'string', 'max:100'],
            'spec_mouse'        => ['nullable', 'string', 'max:100'],
            'acquisition_date'  => ['nullable', 'date'],
            'purchase_cost'     => ['nullable', 'numeric', 'min:0'],
            'warranty_deadline' => ['nullable', 'date'],
            'received_by'       => ['nullable', 'string', 'max:255'],
            'custodian'         => ['nullable', 'string', 'max:255'],
            'supplier_vendor'   => ['nullable', 'string', 'max:255'],
            'software_licenses' => ['nullable', 'string'],
            'image'             => ['nullable', 'image', 'max:5120'],
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            // Delete old image from Cloudinary
            if ($inventoryItem->image_url) {
                (new CloudinaryService())->delete($inventoryItem->image_url);
            }
            $validated['image_url'] = (new CloudinaryService())->upload(
                $request->file('image'),
                'wos/inventory'
            );
        }
        unset($validated['image']);

        // Track recipient change — if received_by changed, close old assignment and open a new one
        $oldRecipient = $inventoryItem->received_by;
        $newRecipient = $validated['received_by'] ?? null;

        $inventoryItem->update($validated);

        if ($newRecipient && $newRecipient !== $oldRecipient) {
            // Close any open assignment
            InventoryAssignment::where('inventory_item_id', $inventoryItem->id)
                ->whereNull('returned_at')
                ->update(['returned_at' => now()]);

            // Open a new one
            InventoryAssignment::create([
                'inventory_item_id' => $inventoryItem->id,
                'recipient_name'    => $newRecipient,
                'assigned_by'       => auth()->user()?->name,
                'assigned_at'       => now(),
            ]);
        }

        return redirect()->route('inventory.show', $inventoryItem)
            ->with('success', 'Asset updated successfully.');
    }

    // ─── Destroy ──────────────────────────────────────────────────────────────

    public function destroy(InventoryItem $inventoryItem): RedirectResponse
    {
        if ($inventoryItem->image_url) {
            (new CloudinaryService())->delete($inventoryItem->image_url);
        }

        $inventoryItem->delete();

        return redirect()->route('inventory.index')
            ->with('success', 'Asset deleted from inventory.');
    }

    // ─── Assign recipient ─────────────────────────────────────────────────────

    public function assignRecipient(Request $request, InventoryItem $inventoryItem): RedirectResponse
    {
        $validated = $request->validate([
            'recipient_name' => ['required', 'string', 'max:255'],
            'notes'          => ['nullable', 'string'],
        ]);

        // Close any open assignment
        InventoryAssignment::where('inventory_item_id', $inventoryItem->id)
            ->whereNull('returned_at')
            ->update(['returned_at' => now()]);

        // Update the item's received_by
        $inventoryItem->update(['received_by' => $validated['recipient_name']]);

        // Log new assignment
        InventoryAssignment::create([
            'inventory_item_id' => $inventoryItem->id,
            'recipient_name'    => $validated['recipient_name'],
            'assigned_by'       => auth()->user()?->name,
            'assigned_at'       => now(),
            'notes'             => $validated['notes'] ?? null,
        ]);

        return back()->with('success', "Asset assigned to {$validated['recipient_name']}.");
    }

    // ─── Attach peripheral ────────────────────────────────────────────────────

    public function attachPeripheral(Request $request, InventoryItem $inventoryItem): RedirectResponse
    {
        $validated = $request->validate([
            'name'          => ['required', 'string', 'max:255'],
            'type'          => ['nullable', 'string', 'max:100'],
            'serial_number' => ['nullable', 'string', 'max:255'],
            'condition'     => ['required', 'in:working,for_repair,defective,for_disposal'],
            'notes'         => ['nullable', 'string'],
        ]);

        $inventoryItem->peripherals()->create($validated);

        return back()->with('success', 'Peripheral attached.');
    }

    // ─── Detach peripheral ────────────────────────────────────────────────────

    public function detachPeripheral(InventoryItem $inventoryItem, InventoryPeripheral $peripheral): RedirectResponse
    {
        abort_if($peripheral->inventory_item_id !== $inventoryItem->id, 404);

        $peripheral->delete();

        return back()->with('success', 'Peripheral removed.');
    }

    // ─── Data helpers ─────────────────────────────────────────────────────────

    private function campuses(): array
    {
        return ['Las Piñas Campus', 'Bacoor Campus'];
    }

    private function departments(): array
    {
        return [
            'Basic Education Department',
            'Office of the Student Affairs (OSA)',
            'Finance and Accounting Office (FAO)',
            'Human Resources Department (HRD)',
            'Higher Education Department (HED)',
            'Office of the Registrar (OOR)',
            'MIS Office',
            'Admin',
            'Unassigned Dept',
        ];
    }

    private function classifications(): array
    {
        return [
            ['value' => 'hardware',  'label' => 'Hardware'],
            ['value' => 'software',  'label' => 'Software'],
            ['value' => 'furniture', 'label' => 'Furniture'],
            ['value' => 'other',     'label' => 'Other'],
        ];
    }

    private function categories(): array
    {
        return [
            'Mini PC', 'Desktop PC', 'Laptop', 'All-in-One PC',
            'Server', 'Monitor', 'Printer', 'Scanner', 'Projector',
            'Router', 'Switch', 'UPS', 'CCTV', 'Tablet',
            'Chair', 'Desk', 'Cabinet', 'Other',
        ];
    }

    private function statuses(): array
    {
        return [
            ['value' => 'active',   'label' => 'Active'],
            ['value' => 'inactive', 'label' => 'Inactive'],
            ['value' => 'disposed', 'label' => 'Disposed'],
            ['value' => 'lost',     'label' => 'Lost'],
        ];
    }

    private function conditions(): array
    {
        return [
            ['value' => 'working',      'label' => 'Working'],
            ['value' => 'for_repair',   'label' => 'For Repair'],
            ['value' => 'defective',    'label' => 'Defective'],
            ['value' => 'for_disposal', 'label' => 'For Disposal'],
        ];
    }
}
