<?php

namespace App\Http\Controllers;

use App\Models\RepositoryItem;
use App\Services\CloudinaryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RepositoryController extends Controller
{
    // ─── Index ────────────────────────────────────────────────────────────────

    public function index(Request $request): Response
    {
        $search  = $request->input('search');
        $tag     = $request->input('tag');
        $perPage = (int) $request->input('per_page', 15);

        $items = RepositoryItem::query()
            ->tag($tag)
            ->when($search, fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('title',     'like', "%{$search}%")
                    ->orWhere('tag',      'like', "%{$search}%")
                    ->orWhere('file_name','like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            }))
            ->orderBy('updated_at', 'desc')
            ->paginate($perPage)
            ->withQueryString();

        // All distinct tags for the filter bar
        $tags = RepositoryItem::select('tag')
            ->distinct()
            ->orderBy('tag')
            ->pluck('tag');

        return Inertia::render('miso-repository/index', [
            'items'   => $items,
            'tags'    => $tags,
            'filters' => $request->only(['search', 'tag', 'per_page']),
        ]);
    }

    // ─── Create form ──────────────────────────────────────────────────────────

    public function create(): Response
    {
        return Inertia::render('miso-repository/create', [
            'existingTags' => RepositoryItem::select('tag')
                ->distinct()
                ->orderBy('tag')
                ->pluck('tag'),
        ]);
    }

    // ─── Store ────────────────────────────────────────────────────────────────

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'tag'         => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'file'        => ['required', 'file', 'max:51200'], // 50MB max
        ]);

        $uploaded = (new CloudinaryService())->uploadRaw(
            $request->file('file'),
            'wos/repository'
        );

        RepositoryItem::create([
            'title'       => $validated['title'],
            'tag'         => strtoupper(trim($validated['tag'])),
            'description' => $validated['description'] ?? null,
            'file_url'    => $uploaded['url'],
            'file_name'   => $uploaded['file_name'],
            'file_type'   => $uploaded['file_type'],
            'file_size'   => $uploaded['file_size'],
            'created_by'  => auth()->user()?->name,
            'last_edited_by' => auth()->user()?->name,
        ]);

        return redirect()->route('repository.index')
            ->with('success', 'File uploaded to repository.');
    }

    // ─── Show ─────────────────────────────────────────────────────────────────

    public function show(RepositoryItem $repositoryItem): Response
    {
        return Inertia::render('miso-repository/show', [
            'item' => array_merge($repositoryItem->toArray(), [
                'file_size_label' => $repositoryItem->file_size_label,
            ]),
        ]);
    }

    // ─── Edit form ────────────────────────────────────────────────────────────

    public function edit(RepositoryItem $repositoryItem): Response
    {
        return Inertia::render('miso-repository/create', [
            'item' => array_merge($repositoryItem->toArray(), [
                'file_size_label' => $repositoryItem->file_size_label,
            ]),
            'existingTags' => RepositoryItem::select('tag')
                ->distinct()
                ->orderBy('tag')
                ->pluck('tag'),
        ]);
    }

    // ─── Update ───────────────────────────────────────────────────────────────

    public function update(Request $request, RepositoryItem $repositoryItem): RedirectResponse
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'tag'         => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'file'        => ['nullable', 'file', 'max:51200'],
        ]);

        $updates = [
            'title'          => $validated['title'],
            'tag'            => strtoupper(trim($validated['tag'])),
            'description'    => $validated['description'] ?? null,
            'last_edited_by' => auth()->user()?->name,
        ];

        // Replace file only if a new one was uploaded
        if ($request->hasFile('file')) {
            // Delete old file from Cloudinary
            (new CloudinaryService())->deleteRaw($repositoryItem->file_url);

            $uploaded = (new CloudinaryService())->uploadRaw(
                $request->file('file'),
                'wos/repository'
            );

            $updates['file_url']   = $uploaded['url'];
            $updates['file_name']  = $uploaded['file_name'];
            $updates['file_type']  = $uploaded['file_type'];
            $updates['file_size']  = $uploaded['file_size'];
        }

        $repositoryItem->update($updates);

        return redirect()->route('repository.show', $repositoryItem)
            ->with('success', 'Repository item updated.');
    }

    // ─── Destroy ──────────────────────────────────────────────────────────────

    public function destroy(RepositoryItem $repositoryItem): RedirectResponse
    {
        (new CloudinaryService())->deleteRaw($repositoryItem->file_url);
        $repositoryItem->delete();

        return redirect()->route('repository.index')
            ->with('success', 'Item deleted from repository.');
    }
}
