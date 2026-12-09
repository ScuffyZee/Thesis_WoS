<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int         $id
 * @property int         $inventory_item_id
 * @property string      $name
 * @property string|null $type
 * @property string|null $serial_number
 * @property string      $condition   working|for_repair|defective|for_disposal
 * @property string|null $notes
 */
#[Fillable([
    'inventory_item_id',
    'name',
    'type',
    'serial_number',
    'condition',
    'notes',
])]
class InventoryPeripheral extends Model
{
    use HasFactory;

    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id');
    }
}
