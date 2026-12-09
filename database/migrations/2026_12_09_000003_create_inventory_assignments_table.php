<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inventory_item_id')
                  ->constrained()
                  ->cascadeOnDelete();

            $table->string('recipient_name');
            $table->string('assigned_by')->nullable();      // MISO staff who made the assignment
            $table->timestamp('assigned_at');
            $table->timestamp('returned_at')->nullable();   // null = current assignment
            $table->text('notes')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_assignments');
    }
};
