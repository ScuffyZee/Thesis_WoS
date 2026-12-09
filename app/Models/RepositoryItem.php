<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int         $id
 * @property string      $title
 * @property string      $tag
 * @property string      $file_name
 * @property string      $file_url
 * @property string|null $file_type
 * @property int|null    $file_size
 * @property string|null $description
 * @property string|null $created_by
 * @property string|null $last_edited_by
 */
#[Fillable([
    'title',
    'tag',
    'file_name',
    'file_url',
    'file_type',
    'file_size',
    'description',
    'created_by',
    'last_edited_by',
])]
class RepositoryItem extends Model
{
    use HasFactory;

    /** Scope filter by tag. */
    public function scopeTag(\Illuminate\Database\Eloquent\Builder $query, ?string $tag): \Illuminate\Database\Eloquent\Builder
    {
        return $tag ? $query->where('tag', $tag) : $query;
    }

    /** Human-readable file size string. */
    public function getFileSizeLabelAttribute(): string
    {
        if (! $this->file_size) return 'Unknown size';
        $kb = $this->file_size / 1024;
        if ($kb < 1024) return round($kb, 1) . ' KB';
        return round($kb / 1024, 2) . ' MB';
    }
}
