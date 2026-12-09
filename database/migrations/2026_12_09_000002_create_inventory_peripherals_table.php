<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_peripherals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inventory_item_id')
                  ->constrained()
                  ->cascadeOnDelete();

            $table->string('name');               // e.g. "HP LaserJet Printer", "Logitech Mouse"
            $table->string('type')->nullable();   // e.g. Mouse, Keyboard, Monitor, Printer
            $table->string('serial_number')->nullable();
            $table->enum('condition', ['working', 'for_repair', 'defective', 'for_disposal'])->default('working');
            $table->text('notes')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_peripherals');
    }
};
