import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface InventoryItem {
    id: number;
    asset_name: string;
    asset_number: string;
    classification: 'hardware' | 'software' | 'furniture' | 'other';
    category: string | null;
    brand_model: string | null;
    quantity: number;
    campus: string | null;
    office_department: string | null;
    status: 'active' | 'inactive' | 'disposed' | 'lost';
    condition: 'working' | 'for_repair' | 'defective' | 'for_disposal';
    serial_number: string | null;
    spec_os: string | null;
    spec_cpu: string | null;
    spec_ram: string | null;
    spec_motherboard: string | null;
    spec_graphics: string | null;
    spec_storage: string | null;
    spec_keyboard: string | null;
    spec_mouse: string | null;
    acquisition_date: string | null;
    purchase_cost: number | null;
    warranty_deadline: string | null;
    received_by: string | null;
    custodian: string | null;
    supplier_vendor: string | null;
    software_licenses: string | null;
    image_url: string | null;
}

interface Peripheral {
    id: number;
    inventory_item_id: number;
    name: string;
    type: string | null;
    serial_number: string | null;
    condition: 'working' | 'for_repair' | 'defective' | 'for_disposal';
    notes: string | null;
    created_at: string;
}

interface Assignment {
    id: number;
    recipient_name: string;
    assigned_by: string | null;
    assigned_at: string;
    returned_at: string | null;
    notes: string | null;
}

interface Props {
    item: InventoryItem;
    peripherals: Peripheral[];
    assignments: Assignment[];
    conditions: { value: string; label: string }[];
}

// ─── Style helpers ────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
    active:   'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-500',
    disposed: 'bg-red-100 text-red-600',
    lost:     'bg-orange-100 text-orange-600',
};

const CONDITION_STYLES: Record<string, string> = {
    working:      'text-emerald-600',
    for_repair:   'text-amber-600',
    defective:    'text-red-600',
    for_disposal: 'text-gray-400',
};

const CONDITION_LABELS: Record<string, string> = {
    working: 'Working', for_repair: 'For Repair',
    defective: 'Defective', for_disposal: 'For Disposal',
};

const CLASSIFICATION_STYLES: Record<string, string> = {
    hardware: 'bg-blue-100 text-blue-700',
    software: 'bg-purple-100 text-purple-700',
    furniture: 'bg-amber-100 text-amber-700',
    other: 'bg-gray-100 text-gray-600',
};

function formatDate(iso: string | null): string {
    if (!iso) return 'N/A';
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}

function formatDateTime(iso: string): string {
    return new Date(iso).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit',
    });
}

function formatCost(cost: number | null): string {
    if (cost === null) return 'N/A';
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(cost);
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function InventoryShow({ item, peripherals, assignments, conditions }: Props) {
    const { flash } = usePage<{ flash: { success: string | null } }>().props;

    const [showAssignModal, setShowAssignModal]       = useState(false);
    const [showPeripheralModal, setShowPeripheralModal] = useState(false);

    const hasSpecs = item.spec_os || item.spec_cpu || item.spec_ram ||
        item.spec_motherboard || item.spec_graphics || item.spec_storage ||
        item.spec_keyboard || item.spec_mouse;

    return (
        <>
            <Head title={`Asset — ${item.asset_name}`} />
            <AppLayout title="Asset Information">

                {/* Flash */}
                {flash?.success && (
                    <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {flash.success}
                    </div>
                )}

                {/* Back + actions */}
                <div className="mb-4 flex items-center justify-between">
                    <Link href="/miso-inventory"
                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                        <ChevronLeftIcon className="h-3.5 w-3.5" />
                        Back to Inventory Catalog
                    </Link>
                    <div className="flex items-center gap-2">
                        <Link href={`/miso-inventory/${item.id}/edit`}
                            className="rounded bg-[#1a1a2e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16213e]">
                            Edit Asset
                        </Link>
                        <button type="button"
                            className="rounded border border-red-200 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
                            onClick={() => {
                                if (confirm(`Delete "${item.asset_name}"? This cannot be undone.`)) {
                                    router.delete(`/miso-inventory/${item.id}`);
                                }
                            }}>
                            Delete
                        </button>
                    </div>
                </div>

                {/* Asset header */}
                <div className="mb-5 flex items-center gap-3">
                    <h2 className="text-xl font-bold text-gray-800">{item.asset_name}</h2>
                    <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize', STATUS_STYLES[item.status])}>
                        {item.status}
                    </span>
                    <span className={cn('rounded px-2 py-0.5 text-[10px] font-bold uppercase', CLASSIFICATION_STYLES[item.classification])}>
                        {item.classification}
                    </span>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                        Qty {item.quantity}
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                    {/* ── Left column (2/3) ────────────────────────────────── */}
                    <div className="space-y-5 lg:col-span-2">

                        {/* Asset Overview */}
                        <Card>
                            <CardHeader label="Asset Overview" />
                            <div className="p-5">
                                <div className="grid grid-cols-3 gap-4">
                                    <InfoField label="Classification" value={item.classification} capitalize />
                                    <InfoField label="Category"      value={item.category} />
                                    <InfoField label="Brand & Model" value={item.brand_model} />
                                    <InfoField label="Status"        value={item.status} capitalize />
                                    <InfoField label="Condition"
                                        value={CONDITION_LABELS[item.condition]}
                                        valueClass={CONDITION_STYLES[item.condition]} />
                                    <InfoField label="Serial Number" value={item.serial_number} />
                                </div>

                                {/* Technical Specs */}
                                {hasSpecs && (
                                    <div className="mt-4 border-t border-gray-100 pt-4">
                                        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                            Technical Specifications
                                        </p>
                                        <div className="space-y-1.5">
                                            <SpecRow label="OS"          value={item.spec_os} />
                                            <SpecRow label="CPU"         value={item.spec_cpu} />
                                            <SpecRow label="RAM"         value={item.spec_ram} />
                                            <SpecRow label="Motherboard" value={item.spec_motherboard} />
                                            <SpecRow label="Graphics"    value={item.spec_graphics} />
                                            <SpecRow label="Storage"     value={item.spec_storage} />
                                            <SpecRow label="Keyboard"    value={item.spec_keyboard} />
                                            <SpecRow label="Mouse"       value={item.spec_mouse} />
                                        </div>
                                    </div>
                                )}

                                {/* Acquisition */}
                                <div className="mt-4 grid grid-cols-3 gap-4 border-t border-gray-100 pt-4">
                                    <InfoField label="Acquisition Date"  value={formatDate(item.acquisition_date)} />
                                    <InfoField label="Purchase Cost"     value={formatCost(item.purchase_cost)} />
                                    <InfoField label="Warranty Deadline" value={formatDate(item.warranty_deadline)} />
                                </div>
                            </div>
                        </Card>

                        {/* Software Licenses */}
                        <Card>
                            <CardHeader label="Software Licenses" />
                            <div className="p-5">
                                {item.software_licenses ? (
                                    <pre className="whitespace-pre-wrap font-sans text-xs text-gray-700">
                                        {item.software_licenses}
                                    </pre>
                                ) : (
                                    <p className="text-xs text-gray-400">No software licenses recorded for this asset.</p>
                                )}
                            </div>
                        </Card>

                        {/* Attached Peripherals */}
                        <Card>
                            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#e63946]">
                                    Attached Peripherals
                                </h3>
                                <button type="button"
                                    onClick={() => setShowPeripheralModal(true)}
                                    className="flex items-center gap-1 rounded bg-[#e63946] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#c1121f]">
                                    <PlusIcon className="h-3 w-3" />
                                    Attach Peripheral
                                </button>
                            </div>
                            <div className="p-5">
                                {peripherals.length === 0 ? (
                                    <p className="text-xs text-gray-400">No peripherals currently attached to this asset.</p>
                                ) : (
                                    <div className="space-y-2">
                                        {peripherals.map((p) => (
                                            <div key={p.id}
                                                className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
                                                <div>
                                                    <p className="text-xs font-semibold text-gray-800">{p.name}</p>
                                                    <p className="text-[10px] text-gray-400">
                                                        {p.type && <span>{p.type} · </span>}
                                                        {p.serial_number && <span>S/N: {p.serial_number} · </span>}
                                                        <span className={cn('font-medium', CONDITION_STYLES[p.condition])}>
                                                            {CONDITION_LABELS[p.condition]}
                                                        </span>
                                                    </p>
                                                    {p.notes && <p className="mt-0.5 text-[10px] text-gray-400">{p.notes}</p>}
                                                </div>
                                                <button type="button"
                                                    onClick={() => {
                                                        if (confirm(`Remove "${p.name}"?`)) {
                                                            router.delete(`/miso-inventory/${item.id}/peripherals/${p.id}`);
                                                        }
                                                    }}
                                                    className="text-[10px] text-red-500 hover:text-red-700">
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Card>

                    </div>

                    {/* ── Right column (1/3) ───────────────────────────────── */}
                    <div className="space-y-5">

                        {/* Asset image */}
                        {item.image_url && (
                            <Card>
                                <img src={item.image_url} alt={item.asset_name}
                                    className="w-full rounded-lg object-cover" />
                            </Card>
                        )}

                        {/* Assignment & Location */}
                        <Card>
                            <CardHeader label="Assignment & Location" />
                            <div className="space-y-3 p-5">
                                <InfoField label="Campus"            value={item.campus} />
                                <InfoField label="Office / Department" value={item.office_department} />

                                <div className="border-t border-gray-100 pt-3">
                                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                                        Received By / Recipient
                                    </p>
                                    {item.received_by ? (
                                        <p className="rounded bg-[#e63946]/10 px-3 py-1.5 text-xs font-semibold text-[#e63946]">
                                            {item.received_by}
                                        </p>
                                    ) : (
                                        <p className="text-xs text-gray-400">Unassigned</p>
                                    )}
                                </div>

                                {item.custodian && (
                                    <div className="flex items-center gap-2 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a2e] text-[10px] font-bold text-white">
                                            {item.custodian.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-gray-800">{item.custodian}</p>
                                            <p className="text-[10px] text-gray-400">Custodian (MISO Staff)</p>
                                        </div>
                                    </div>
                                )}

                                {item.supplier_vendor && (
                                    <InfoField label="Supplier / Vendor" value={item.supplier_vendor} />
                                )}

                                <button type="button"
                                    onClick={() => setShowAssignModal(true)}
                                    className="mt-1 w-full rounded border border-[#e63946] py-1.5 text-xs font-semibold text-[#e63946] hover:bg-[#e63946]/5">
                                    Reassign Recipient
                                </button>
                            </div>
                        </Card>

                        {/* Recipient Assignment History */}
                        <Card>
                            <CardHeader label="Recipient Assignment History" />
                            <div className="p-5">
                                {assignments.length === 0 ? (
                                    <p className="text-xs text-gray-400">No assignment history yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {assignments.map((a, idx) => (
                                            <div key={a.id}
                                                className={cn(
                                                    'rounded-lg border p-3 text-xs',
                                                    idx === 0 && !a.returned_at
                                                        ? 'border-emerald-200 bg-emerald-50'
                                                        : 'border-gray-100 bg-gray-50',
                                                )}>
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#1a1a2e] text-[9px] font-bold text-white">
                                                            {a.recipient_name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                                                        </div>
                                                        <p className="font-semibold text-gray-800">{a.recipient_name}</p>
                                                    </div>
                                                    {idx === 0 && !a.returned_at && (
                                                        <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-bold text-white">
                                                            CURRENT
                                                        </span>
                                                    )}
                                                </div>
                                                {a.assigned_by && (
                                                    <p className="mt-1 text-[10px] text-gray-400">
                                                        Assigned by {a.assigned_by}
                                                    </p>
                                                )}
                                                <p className="mt-0.5 text-[10px] text-gray-400">
                                                    Assigned: {formatDateTime(a.assigned_at)}
                                                </p>
                                                {a.returned_at && (
                                                    <p className="text-[10px] text-gray-400">
                                                        Returned: {formatDateTime(a.returned_at)}
                                                    </p>
                                                )}
                                                {a.notes && (
                                                    <p className="mt-1 text-[10px] italic text-gray-500">{a.notes}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Card>

                    </div>
                </div>

            </AppLayout>

            {/* ── Assign Recipient Modal ────────────────────────────────────── */}
            {showAssignModal && (
                <AssignModal
                    itemId={item.id}
                    onClose={() => setShowAssignModal(false)}
                />
            )}

            {/* ── Attach Peripheral Modal ───────────────────────────────────── */}
            {showPeripheralModal && (
                <PeripheralModal
                    itemId={item.id}
                    conditions={conditions}
                    onClose={() => setShowPeripheralModal(false)}
                />
            )}
        </>
    );
}

// ─── Assign Recipient Modal ───────────────────────────────────────────────────

function AssignModal({ itemId, onClose }: { itemId: number; onClose: () => void }) {
    const { data, setData, post, processing, errors } = useForm({
        recipient_name: '',
        notes: '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(`/miso-inventory/${itemId}/assign`, { onSuccess: onClose });
    }

    return (
        <ModalWrapper onClose={onClose} title="Reassign Recipient">
            <form onSubmit={handleSubmit} className="space-y-4 p-5">
                <div>
                    <ModalLabel text="Recipient Name" required />
                    <input type="text" value={data.recipient_name}
                        onChange={(e) => setData('recipient_name', e.target.value)}
                        placeholder="Full name of recipient"
                        className={modalInput(!!errors.recipient_name)} />
                    {errors.recipient_name && <ModalError msg={errors.recipient_name} />}
                </div>
                <div>
                    <ModalLabel text="Notes (optional)" />
                    <textarea value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        rows={3}
                        placeholder="Reason for reassignment, etc."
                        className={modalInput(false) + ' resize-none'} />
                </div>
                <ModalFooter onClose={onClose} processing={processing} label="Assign" />
            </form>
        </ModalWrapper>
    );
}

// ─── Attach Peripheral Modal ──────────────────────────────────────────────────

function PeripheralModal({
    itemId,
    conditions,
    onClose,
}: {
    itemId: number;
    conditions: { value: string; label: string }[];
    onClose: () => void;
}) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        type: '',
        serial_number: '',
        condition: 'working',
        notes: '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        post(`/miso-inventory/${itemId}/peripherals`, { onSuccess: onClose });
    }

    return (
        <ModalWrapper onClose={onClose} title="Attach Peripheral">
            <form onSubmit={handleSubmit} className="space-y-4 p-5">
                <div>
                    <ModalLabel text="Peripheral Name" required />
                    <input type="text" value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="e.g. Logitech Mouse M100"
                        className={modalInput(!!errors.name)} />
                    {errors.name && <ModalError msg={errors.name} />}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <ModalLabel text="Type" />
                        <input type="text" value={data.type}
                            onChange={(e) => setData('type', e.target.value)}
                            placeholder="e.g. Mouse, Monitor"
                            className={modalInput(false)} />
                    </div>
                    <div>
                        <ModalLabel text="Serial Number" />
                        <input type="text" value={data.serial_number}
                            onChange={(e) => setData('serial_number', e.target.value)}
                            placeholder="S/N (optional)"
                            className={modalInput(false)} />
                    </div>
                </div>
                <div>
                    <ModalLabel text="Condition" required />
                    <select value={data.condition}
                        onChange={(e) => setData('condition', e.target.value)}
                        className={cn(modalInput(!!errors.condition), 'bg-white appearance-none')}>
                        {conditions.map((c) => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <ModalLabel text="Notes (optional)" />
                    <textarea value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        rows={2}
                        className={modalInput(false) + ' resize-none'} />
                </div>
                <ModalFooter onClose={onClose} processing={processing} label="Attach" />
            </form>
        </ModalWrapper>
    );
}

// ─── Shared modal primitives ──────────────────────────────────────────────────

function ModalWrapper({ title, onClose, children }: {
    title: string; onClose: () => void; children: React.ReactNode;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-4">
                    <h3 className="text-sm font-bold text-gray-800">{title}</h3>
                    <button type="button" onClick={onClose}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200">
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

function ModalFooter({ onClose, processing, label }: {
    onClose: () => void; processing: boolean; label: string;
}) {
    return (
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
            <button type="button" onClick={onClose}
                className="rounded border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
                Cancel
            </button>
            <button type="submit" disabled={processing}
                className="rounded bg-[#1a1a2e] px-5 py-2 text-xs font-semibold text-white hover:bg-[#16213e] disabled:opacity-60">
                {processing ? 'Saving…' : label}
            </button>
        </div>
    );
}

function ModalLabel({ text, required }: { text: string; required?: boolean }) {
    return (
        <label className="mb-1 block text-xs font-medium text-gray-700">
            {text}{required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
    );
}

function ModalError({ msg }: { msg?: string }) {
    if (!msg) return null;
    return <p className="mt-1 text-[10px] text-red-500">{msg}</p>;
}

function modalInput(error: boolean) {
    return cn(
        'w-full rounded border px-3 py-2 text-xs text-gray-700 focus:ring-1 focus:outline-none',
        error
            ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
            : 'border-gray-200 focus:border-blue-400 focus:ring-blue-100',
    );
}

// ─── Info display primitives ──────────────────────────────────────────────────

function Card({ children }: { children: React.ReactNode }) {
    return (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            {children}
        </div>
    );
}

function CardHeader({ label }: { label: string }) {
    return (
        <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#e63946]">{label}</h3>
        </div>
    );
}

function InfoField({ label, value, capitalize = false, valueClass }: {
    label: string;
    value: string | null | undefined;
    capitalize?: boolean;
    valueClass?: string;
}) {
    return (
        <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{label}</p>
            <p className={cn(
                'mt-0.5 text-xs font-medium',
                valueClass ?? 'text-gray-800',
                capitalize && 'capitalize',
                !value && 'text-gray-400',
            )}>
                {value ?? 'N/A'}
            </p>
        </div>
    );
}

function SpecRow({ label, value }: { label: string; value: string | null }) {
    if (!value) return null;
    return (
        <div className="flex items-baseline gap-3 border-b border-gray-50 pb-1 text-xs">
            <span className="w-28 flex-shrink-0 font-medium text-gray-500">{label}</span>
            <span className="text-gray-800">{value}</span>
        </div>
    );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronLeftIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>;
}

function PlusIcon({ className }: { className?: string }) {
    return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>;
}
