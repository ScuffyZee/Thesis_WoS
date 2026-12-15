import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { Head, Link, router, useForm } from '@inertiajs/react';
import type { ChangeEvent } from 'react';
import { useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface InventoryItem {
    id: number;
    asset_name: string;
    asset_number: string;
    classification: string;
    category: string | null;
    brand_model: string | null;
    quantity: number;
    campus: string | null;
    office_department: string | null;
    status: string;
    condition: string;
    serial_number: string | null;
    specifications: Record<string, string> | null;
    acquisition_date: string | null;
    purchase_cost: number | null;
    warranty_deadline: string | null;
    received_by: string | null;
    custodian: string | null;
    supplier_vendor: string | null;
    software_licenses: string | null;
    image_url: string | null;
}

interface FormData {
    asset_name: string;
    asset_number: string;
    classification: string;
    category: string;
    brand_model: string;
    quantity: string;
    campus: string;
    office_department: string;
    status: string;
    condition: string;
    serial_number: string;
    acquisition_date: string;
    purchase_cost: string;
    warranty_deadline: string;
    received_by: string;
    custodian: string;
    supplier_vendor: string;
    software_licenses: string;
    [key: string]: string;
}

interface Props {
    item?: InventoryItem;
    campuses: string[];
    departments: string[];
    classifications: { value: string; label: string }[];
    categories: string[];
    statuses: { value: string; label: string }[];
    conditions: { value: string; label: string }[];
    nextAssetNumber: string;
}

// ─── Spec row type ────────────────────────────────────────────────────────────

interface SpecRow { label: string; value: string; }

// ─── Component ────────────────────────────────────────────────────────────────

export default function InventoryCreate({
    item, campuses, departments, classifications,
    categories, statuses, conditions, nextAssetNumber,
}: Props) {
    const isEdit = !!item;

    const { data, setData, processing, errors } = useForm<FormData>({
        asset_name:        item?.asset_name        ?? '',
        asset_number:      item?.asset_number      ?? nextAssetNumber,
        classification:    item?.classification    ?? 'hardware',
        category:          item?.category          ?? '',
        brand_model:       item?.brand_model       ?? '',
        quantity:          String(item?.quantity   ?? 1),
        campus:            item?.campus            ?? '',
        office_department: item?.office_department ?? '',
        status:            item?.status            ?? 'active',
        condition:         item?.condition         ?? 'working',
        serial_number:     item?.serial_number     ?? '',
        acquisition_date:  item?.acquisition_date  ?? '',
        purchase_cost:     item?.purchase_cost != null ? String(item.purchase_cost) : '',
        warranty_deadline: item?.warranty_deadline ?? '',
        received_by:       item?.received_by       ?? '',
        custodian:         item?.custodian         ?? '',
        supplier_vendor:   item?.supplier_vendor   ?? '',
        software_licenses: item?.software_licenses ?? '',
    });

    // Specifications — managed as an array of {label, value} rows
    const [specs, setSpecs] = useState<SpecRow[]>(() => {
        if (item?.specifications && Object.keys(item.specifications).length > 0) {
            return Object.entries(item.specifications).map(([label, value]) => ({ label, value }));
        }
        return [{ label: '', value: '' }];
    });

    function addSpecRow() {
        setSpecs((prev) => [...prev, { label: '', value: '' }]);
    }

    function removeSpecRow(i: number) {
        setSpecs((prev) => prev.filter((_, idx) => idx !== i));
    }

    function updateSpec(i: number, field: 'label' | 'value', val: string) {
        setSpecs((prev) => prev.map((row, idx) => idx === i ? { ...row, [field]: val } : row));
    }

    // Image upload state
    const [imagePreview, setImagePreview] = useState<string | null>(item?.image_url ?? null);
    const [imageFile, setImageFile]       = useState<File | null>(null);
    const fileInputRef                    = useRef<HTMLInputElement>(null);

    function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null;
        setImageFile(file);
        if (file) setImagePreview(URL.createObjectURL(file));
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        const payload = new FormData();
        payload.append('_method', isEdit ? 'PUT' : 'POST');

        // Append all text fields
        (Object.keys(data) as (keyof typeof data)[]).forEach((key) => {
            if (data[key] !== '') payload.append(key, data[key]);
        });

        // Append specifications as specifications[Label] = Value
        specs.forEach(({ label, value }) => {
            if (label.trim() && value.trim()) {
                payload.append(`specifications[${label.trim()}]`, value.trim());
            }
        });

        // Append image if selected
        if (imageFile) payload.append('image', imageFile);

        const url = isEdit ? `/miso-inventory/${item!.id}` : '/miso-inventory';
        router.post(url, payload);
    }

    return (
        <>
            <Head title={isEdit ? `Edit — ${item!.asset_name}` : 'Add Asset'} />
            <AppLayout title={isEdit ? 'Edit Asset' : 'Add New Asset'}>

                {/* Back link */}
                <Link
                    href={isEdit ? `/miso-inventory/${item!.id}` : '/miso-inventory'}
                    className="mb-4 inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                    <ChevronLeftIcon className="h-3.5 w-3.5" />
                    {isEdit ? 'Back to Asset' : 'Back to Inventory'}
                </Link>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                        {/* ── Left column (2/3) ──────────────────────────── */}
                        <div className="space-y-5 lg:col-span-2">

                            {/* Identity */}
                            <Section label="Asset Identity">
                                <div className="grid grid-cols-2 gap-4 p-5">
                                    <div className="col-span-2 sm:col-span-1">
                                        <Label text="Asset Name" required />
                                        <input type="text" value={data.asset_name}
                                            onChange={(e) => setData('asset_name', e.target.value)}
                                            placeholder="e.g. BED-PC06"
                                            className={inputCls(!!errors.asset_name)} />
                                        <FieldError msg={errors.asset_name} />
                                    </div>
                                    <div className="col-span-2 sm:col-span-1">
                                        <Label text="Asset Number" required />
                                        <input type="text" value={data.asset_number}
                                            onChange={(e) => setData('asset_number', e.target.value)}
                                            className={inputCls(!!errors.asset_number)} />
                                        <FieldError msg={errors.asset_number} />
                                    </div>
                                    <div>
                                        <Label text="Classification" required />
                                        <select value={data.classification}
                                            onChange={(e) => setData('classification', e.target.value)}
                                            className={selectCls(!!errors.classification)}>
                                            {classifications.map((c) => (
                                                <option key={c.value} value={c.value}>{c.label}</option>
                                            ))}
                                        </select>
                                        <FieldError msg={errors.classification} />
                                    </div>
                                    <div>
                                        <Label text="Category" />
                                        <select value={data.category}
                                            onChange={(e) => setData('category', e.target.value)}
                                            className={selectCls(!!errors.category)}>
                                            <option value="">— Select Category —</option>
                                            {categories.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                        <FieldError msg={errors.category} />
                                    </div>
                                    <div>
                                        <Label text="Brand / Model" />
                                        <input type="text" value={data.brand_model}
                                            onChange={(e) => setData('brand_model', e.target.value)}
                                            placeholder="e.g. Dell Optiplex 3080"
                                            className={inputCls(!!errors.brand_model)} />
                                        <FieldError msg={errors.brand_model} />
                                    </div>
                                    <div>
                                        <Label text="Serial Number" />
                                        <input type="text" value={data.serial_number}
                                            onChange={(e) => setData('serial_number', e.target.value)}
                                            placeholder="S/N (optional)"
                                            className={inputCls(!!errors.serial_number)} />
                                        <FieldError msg={errors.serial_number} />
                                    </div>
                                    <div>
                                        <Label text="Quantity" required />
                                        <input type="number" min={1} value={data.quantity}
                                            onChange={(e) => setData('quantity', e.target.value)}
                                            className={inputCls(!!errors.quantity)} />
                                        <FieldError msg={errors.quantity} />
                                    </div>
                                    <div>
                                        <Label text="Status" required />
                                        <select value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className={selectCls(!!errors.status)}>
                                            {statuses.map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                        <FieldError msg={errors.status} />
                                    </div>
                                    <div>
                                        <Label text="Condition" required />
                                        <select value={data.condition}
                                            onChange={(e) => setData('condition', e.target.value)}
                                            className={selectCls(!!errors.condition)}>
                                            {conditions.map((c) => (
                                                <option key={c.value} value={c.value}>{c.label}</option>
                                            ))}
                                        </select>
                                        <FieldError msg={errors.condition} />
                                    </div>
                                </div>
                            </Section>

                            {/* Technical Specifications — flexible key-value */}
                            <Section label="Technical Specifications">
                                <div className="p-5">
                                    <p className="mb-3 text-[10px] text-gray-400">
                                        Add any specs relevant to this asset type — e.g. OS, CPU, Print Speed, Lumens, etc.
                                    </p>
                                    <div className="space-y-2">
                                        {specs.map((row, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={row.label}
                                                    onChange={(e) => updateSpec(i, 'label', e.target.value)}
                                                    placeholder="Label (e.g. CPU, Print Speed)"
                                                    className={cn(inputCls(false), 'flex-1')}
                                                />
                                                <span className="text-gray-400">:</span>
                                                <input
                                                    type="text"
                                                    value={row.value}
                                                    onChange={(e) => updateSpec(i, 'value', e.target.value)}
                                                    placeholder="Value (e.g. Intel i5, 30 ppm)"
                                                    className={cn(inputCls(false), 'flex-1')}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeSpecRow(i)}
                                                    className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded border border-gray-200 text-gray-400 hover:border-red-300 hover:text-red-500"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addSpecRow}
                                        className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-blue-500 hover:text-blue-700"
                                    >
                                        <PlusIcon className="h-3.5 w-3.5" />
                                        Add Specification
                                    </button>
                                </div>
                            </Section>

                            {/* Acquisition */}
                            <Section label="Acquisition Details">
                                <div className="grid grid-cols-3 gap-4 p-5">
                                    <div>
                                        <Label text="Acquisition Date" />
                                        <input type="date" value={data.acquisition_date}
                                            onChange={(e) => setData('acquisition_date', e.target.value)}
                                            className={inputCls(!!errors.acquisition_date)} />
                                        <FieldError msg={errors.acquisition_date} />
                                    </div>
                                    <div>
                                        <Label text="Purchase Cost (PHP)" />
                                        <input type="number" min={0} step="0.01" value={data.purchase_cost}
                                            onChange={(e) => setData('purchase_cost', e.target.value)}
                                            placeholder="0.00"
                                            className={inputCls(!!errors.purchase_cost)} />
                                        <FieldError msg={errors.purchase_cost} />
                                    </div>
                                    <div>
                                        <Label text="Warranty Deadline" />
                                        <input type="date" value={data.warranty_deadline}
                                            onChange={(e) => setData('warranty_deadline', e.target.value)}
                                            className={inputCls(!!errors.warranty_deadline)} />
                                        <FieldError msg={errors.warranty_deadline} />
                                    </div>
                                </div>
                            </Section>

                            {/* Software Licenses */}
                            <Section label="Software Licenses">
                                <div className="p-5">
                                    <textarea
                                        value={data.software_licenses}
                                        onChange={(e) => setData('software_licenses', e.target.value)}
                                        rows={4}
                                        placeholder="List installed software licenses, keys, or notes here…"
                                        className={cn(inputCls(false), 'resize-y')}
                                    />
                                </div>
                            </Section>

                        </div>

                        {/* ── Right column (1/3) ─────────────────────────── */}
                        <div className="space-y-5">

                            {/* Asset image */}
                            <Section label="Asset Image">
                                <div className="p-5">
                                    {imagePreview ? (
                                        <div className="relative">
                                            <img src={imagePreview} alt="preview"
                                                className="w-full rounded-lg border border-gray-200 object-cover" />
                                            <button type="button"
                                                onClick={() => { setImagePreview(null); setImageFile(null); }}
                                                className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white hover:bg-red-700">
                                                ×
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 py-10 hover:border-gray-300">
                                            <ImageIcon className="mb-2 h-8 w-8 text-gray-300" />
                                            <p className="text-xs text-gray-400">Click to upload image</p>
                                            <p className="mt-0.5 text-[10px] text-gray-300">PNG, JPG up to 5MB</p>
                                        </div>
                                    )}
                                    <input ref={fileInputRef} type="file" accept="image/*"
                                        className="hidden"
                                        onChange={handleImageChange} />
                                </div>
                            </Section>

                            {/* Assignment & Location */}
                            <Section label="Assignment & Location">
                                <div className="space-y-4 p-5">
                                    <div>
                                        <Label text="Campus" />
                                        <select value={data.campus}
                                            onChange={(e) => setData('campus', e.target.value)}
                                            className={selectCls(!!errors.campus)}>
                                            <option value="">— Select Campus —</option>
                                            {campuses.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                        <FieldError msg={errors.campus} />
                                    </div>
                                    <div>
                                        <Label text="Office / Department" />
                                        <select value={data.office_department}
                                            onChange={(e) => setData('office_department', e.target.value)}
                                            className={selectCls(!!errors.office_department)}>
                                            <option value="">— Select Department —</option>
                                            {departments.map((d) => (
                                                <option key={d} value={d}>{d}</option>
                                            ))}
                                        </select>
                                        <FieldError msg={errors.office_department} />
                                    </div>
                                    <div>
                                        <Label text="Received By / Recipient" />
                                        <input type="text" value={data.received_by}
                                            onChange={(e) => setData('received_by', e.target.value)}
                                            placeholder="Full name of recipient"
                                            className={inputCls(!!errors.received_by)} />
                                        <FieldError msg={errors.received_by} />
                                        {!isEdit && data.received_by && (
                                            <p className="mt-1 text-[10px] text-blue-500">
                                                An assignment record will be created automatically.
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label text="Custodian (MISO Staff)" />
                                        <input type="text" value={data.custodian}
                                            onChange={(e) => setData('custodian', e.target.value)}
                                            placeholder="MISO staff member name"
                                            className={inputCls(!!errors.custodian)} />
                                        <FieldError msg={errors.custodian} />
                                    </div>
                                    <div>
                                        <Label text="Supplier / Vendor" />
                                        <input type="text" value={data.supplier_vendor}
                                            onChange={(e) => setData('supplier_vendor', e.target.value)}
                                            placeholder="e.g. PC Express, Dynaquest"
                                            className={inputCls(!!errors.supplier_vendor)} />
                                        <FieldError msg={errors.supplier_vendor} />
                                    </div>
                                </div>
                            </Section>

                            {/* Submit */}
                            <div className="flex flex-col gap-2">
                                <button type="submit" disabled={processing}
                                    className="w-full rounded bg-[#e63946] py-2.5 text-xs font-semibold text-white hover:bg-[#c1121f] disabled:opacity-60">
                                    {processing ? 'Saving…' : isEdit ? 'Save Changes' : 'Add to Inventory'}
                                </button>
                                <Link
                                    href={isEdit ? `/miso-inventory/${item!.id}` : '/miso-inventory'}
                                    className="w-full rounded border border-gray-200 py-2.5 text-center text-xs font-medium text-gray-600 hover:bg-gray-50">
                                    Cancel
                                </Link>
                            </div>

                        </div>
                    </div>
                </form>

            </AppLayout>
        </>
    );
}

// ─── Form helpers ─────────────────────────────────────────────────────────────

function Label({ text, required }: { text: string; required?: boolean }) {
    return (
        <label className="mb-1 block text-xs font-medium text-gray-700">
            {text}{required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
    );
}

function FieldError({ msg }: { msg?: string }) {
    if (!msg) return null;
    return <p className="mt-1 text-[10px] text-red-500">{msg}</p>;
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 bg-gray-50 px-5 py-2.5">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#e63946]">{label}</h3>
            </div>
            {children}
        </div>
    );
}

function inputCls(error: boolean) {
    return cn(
        'w-full rounded border px-3 py-2 text-xs text-gray-700 focus:ring-1 focus:outline-none',
        error
            ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
            : 'border-gray-200 focus:border-blue-400 focus:ring-blue-100',
    );
}

function selectCls(error: boolean) {
    return cn(inputCls(error), 'bg-white appearance-none');
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronLeftIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>;
}
function ImageIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>;
}
function PlusIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>;
}
