<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();

            // Identity
            $table->string('asset_name');                                // e.g. BED-PC06
            $table->string('asset_number')->unique();                    // e.g. SFAC-AST-00187
            $table->enum('classification', ['hardware', 'software', 'furniture', 'other'])->default('hardware');
            $table->string('category')->nullable();                      // e.g. Mini PC, Laptop, Printer
            $table->string('brand_model')->nullable();                   // e.g. Dell, HP EliteBook 840
            $table->integer('quantity')->default(1);

            // Location
            $table->string('campus')->nullable();
            $table->string('office_department')->nullable();

            // Status
            $table->enum('status', ['active', 'inactive', 'disposed', 'lost'])->default('active');
            $table->enum('condition', ['working', 'for_repair', 'defective', 'for_disposal'])->default('working');
            $table->string('serial_number')->nullable();

            // Technical specs (hardware)
            $table->string('spec_os')->nullable();
            $table->string('spec_cpu')->nullable();
            $table->string('spec_ram')->nullable();
            $table->string('spec_motherboard')->nullable();
            $table->string('spec_graphics')->nullable();
            $table->string('spec_storage')->nullable();
            $table->string('spec_keyboard')->nullable();
            $table->string('spec_mouse')->nullable();

            // Acquisition
            $table->date('acquisition_date')->nullable();
            $table->decimal('purchase_cost', 12, 2)->nullable();
            $table->date('warranty_deadline')->nullable();

            // Current assignment
            $table->string('received_by')->nullable();         // recipient name
            $table->string('custodian')->nullable();           // MISO staff custodian

            // Supplier / vendor
            $table->string('supplier_vendor')->nullable();

            // Software licenses (free-text)
            $table->text('software_licenses')->nullable();

            // Image
            $table->string('image_url')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_items');
    }
};
