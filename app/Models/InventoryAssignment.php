<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int         $id
 * @property int         $inventory_item_id
 * @property string      $recipient_name
 * @property string|null $assigned_by
 * @property Carbon      $assigned_at
 * @property Carbon|null $returned_at
 * @property string|null $notes
 */
#[Fillable([
    'inventory_item_id',
    'recipient_name',
    'assigned_by',
    'assigned_at',
    'returned_at',
    'notes',
])]
class InventoryAssignment extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'assigned_at' => 'datetime',
            'returned_at' => 'datetime',
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id');
    }
}
