<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int         $id
 * @property string      $asset_name
 * @property string      $asset_number
 * @property string      $classification   hardware|software|furniture|other
 * @property string|null $category
 * @property string|null $brand_model
 * @property int         $quantity
 * @property string|null $campus
 * @property string|null $office_department
 * @property string      $status           active|inactive|disposed|lost
 * @property string      $condition        working|for_repair|defective|for_disposal
 * @property string|null $serial_number
 * @property string|null $spec_os
 * @property string|null $spec_cpu
 * @property string|null $spec_ram
 * @property string|null $spec_motherboard
 * @property string|null $spec_graphics
 * @property string|null $spec_storage
 * @property string|null $spec_keyboard
 * @property string|null $spec_mouse
 * @property string|null $acquisition_date
 * @property float|null  $purchase_cost
 * @property string|null $warranty_deadline
 * @property string|null $received_by
 * @property string|null $custodian
 * @property string|null $supplier_vendor
 * @property string|null $software_licenses
 * @property string|null $image_url
 */
#[Fillable([
    'asset_name',
    'asset_number',
    'classification',
    'category',
    'brand_model',
    'quantity',
    'campus',
    'office_department',
    'status',
    'condition',
    'serial_number',
    'spec_os',
    'spec_cpu',
    'spec_ram',
    'spec_motherboard',
    'spec_graphics',
    'spec_storage',
    'spec_keyboard',
    'spec_mouse',
    'acquisition_date',
    'purchase_cost',
    'warranty_deadline',
    'received_by',
    'custodian',
    'supplier_vendor',
    'software_licenses',
    'image_url',
])]
class InventoryItem extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'acquisition_date'  => 'date',
            'warranty_deadline' => 'date',
            'purchase_cost'     => 'float',
        ];
    }

    // ─── Relationships ────────────────────────────────────────────────────────

    public function peripherals(): HasMany
    {
        return $this->hasMany(InventoryPeripheral::class);
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(InventoryAssignment::class)->orderByDesc('assigned_at');
    }

    public function currentAssignment(): HasMany
    {
        return $this->hasMany(InventoryAssignment::class)->whereNull('returned_at')->latest('assigned_at');
    }

    // ─── Auto-generate asset number ───────────────────────────────────────────

    /**
     * Generate the next asset number in the format SFAC-AST-NNNNN.
     */
    public static function generateAssetNumber(): string
    {
        $prefix = 'SFAC-AST-';
        $last   = static::where('asset_number', 'like', "{$prefix}%")
            ->orderBy('id', 'desc')
            ->first();

        $next = $last
            ? (int) substr($last->asset_number, strlen($prefix)) + 1
            : 1;

        return $prefix . str_pad((string) $next, 5, '0', STR_PAD_LEFT);
    }

    // ─── Scopes ───────────────────────────────────────────────────────────────

    public function scopeCampus(\Illuminate\Database\Eloquent\Builder $query, ?string $campus): \Illuminate\Database\Eloquent\Builder
    {
        return $campus ? $query->where('campus', $campus) : $query;
    }

    public function scopeClassification(\Illuminate\Database\Eloquent\Builder $query, ?string $classification): \Illuminate\Database\Eloquent\Builder
    {
        return $classification ? $query->where('classification', $classification) : $query;
    }

    public function scopeStatus(\Illuminate\Database\Eloquent\Builder $query, ?string $status): \Illuminate\Database\Eloquent\Builder
    {
        return $status ? $query->where('status', $status) : $query;
    }

    public function scopeCondition(\Illuminate\Database\Eloquent\Builder $query, ?string $condition): \Illuminate\Database\Eloquent\Builder
    {
        return $condition ? $query->where('condition', $condition) : $query;
    }
}
