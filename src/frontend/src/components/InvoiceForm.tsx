import { useEffect, useState } from 'react';
import { useGetInvoice, useCreateInvoice, useUpdateInvoice } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, Loader2, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface InvoiceFormProps {
  invoiceId: bigint | null;
  onSuccess: () => void;
  onCancel: () => void;
}

interface LineItemInput {
  description: string;
  quantity: string;
  rate: string;
}

export default function InvoiceForm({ invoiceId, onSuccess, onCancel }: InvoiceFormProps) {
  const isEditMode = invoiceId !== null;
  const { data: invoice, isLoading: isLoadingInvoice } = useGetInvoice(invoiceId);
  const { mutate: createInvoice, isPending: isCreating } = useCreateInvoice();
  const { mutate: updateInvoice, isPending: isUpdating } = useUpdateInvoice();

  const [clientName, setClientName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [taxPercentage, setTaxPercentage] = useState('10');
  const [items, setItems] = useState<LineItemInput[]>([
    { description: '', quantity: '1', rate: '0' },
  ]);

  useEffect(() => {
    if (invoice) {
      setClientName(invoice.clientName);
      setInvoiceNumber(invoice.invoiceNumber);
      setDate(new Date(Number(invoice.date) / 1_000_000).toISOString().split('T')[0]);
      setTaxPercentage(invoice.taxPercentage.toString());
      setItems(
        invoice.items.map((item) => ({
          description: item.description,
          quantity: item.quantity.toString(),
          rate: (Number(item.rate) / 100).toString(),
        }))
      );
    } else if (!isEditMode) {
      const nextInvoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
      setInvoiceNumber(nextInvoiceNumber);
    }
  }, [invoice, isEditMode]);

  const addItem = () => {
    setItems([...items, { description: '', quantity: '1', rate: '0' }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof LineItemInput, value: string) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const quantity = parseFloat(item.quantity) || 0;
      const rate = parseFloat(item.rate) || 0;
      return sum + quantity * rate;
    }, 0);
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const tax = parseFloat(taxPercentage) || 0;
    return (subtotal * tax) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const invoiceInput = {
      clientName,
      invoiceNumber,
      date: BigInt(new Date(date).getTime() * 1_000_000),
      items: items.map((item) => ({
        description: item.description,
        quantity: BigInt(Math.round(parseFloat(item.quantity) || 0)),
        rate: BigInt(Math.round((parseFloat(item.rate) || 0) * 100)),
      })),
      taxPercentage: BigInt(Math.round(parseFloat(taxPercentage) || 0)),
    };

    if (isEditMode && invoiceId) {
      updateInvoice(
        { id: invoiceId, invoiceInput },
        { onSuccess }
      );
    } else {
      createInvoice(invoiceInput, { onSuccess });
    }
  };

  const isPending = isCreating || isUpdating;

  if (isLoadingInvoice && isEditMode) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <div className="space-y-4">
          <Skeleton className="h-12 w-64 rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={onCancel} className="h-10 w-10 rounded-xl glass-card hover:glass-card">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            {isEditMode ? 'Edit Invoice' : 'Create Invoice'}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {isEditMode ? 'Update invoice details' : 'Fill in the details to create a new invoice'}
          </p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Invoice Details</h2>
        </div>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="clientName" className="text-sm font-medium">Client Name *</Label>
              <Input
                id="clientName"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client name"
                required
                className="glass-input rounded-xl h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoiceNumber" className="text-sm font-medium">Invoice Number *</Label>
              <Input
                id="invoiceNumber"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="INV-001"
                required
                className="glass-input rounded-xl h-11"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-medium">Date *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="glass-input rounded-xl h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxPercentage" className="text-sm font-medium">Tax Percentage (%)</Label>
              <Input
                id="taxPercentage"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={taxPercentage}
                onChange={(e) => setTaxPercentage(e.target.value)}
                placeholder="10"
                className="glass-input rounded-xl h-11"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Line Items</h2>
          <Button type="button" variant="outline" size="sm" onClick={addItem} className="rounded-xl glass-card hover:glass-card">
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="space-y-4 rounded-xl glass-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor={`description-${index}`} className="text-sm font-medium">Description *</Label>
                    <Input
                      id={`description-${index}`}
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      placeholder="Item description"
                      required
                      className="glass-input rounded-xl h-11"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor={`quantity-${index}`} className="text-sm font-medium">Quantity *</Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        required
                        className="glass-input rounded-xl h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`rate-${index}`} className="text-sm font-medium">Rate ($) *</Label>
                      <Input
                        id={`rate-${index}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) => updateItem(index, 'rate', e.target.value)}
                        required
                        className="glass-input rounded-xl h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Total</Label>
                      <div className="flex h-11 items-center rounded-xl glass-card px-4 text-sm font-medium">
                        ${((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0)).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
                {items.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(index)}
                    className="h-10 w-10 rounded-xl glass-card hover:glass-card text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="space-y-3">
          <div className="flex justify-between text-base">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base">
            <span className="text-muted-foreground">Tax ({taxPercentage}%)</span>
            <span className="font-medium">${calculateTax().toFixed(2)}</span>
          </div>
          <Separator className="bg-border/30" />
          <div className="flex justify-between text-xl font-semibold">
            <span>Total</span>
            <span className="text-primary">${calculateTotal().toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending} className="rounded-xl glass-card hover:glass-card">
          Cancel
        </Button>
        <Button type="submit" disabled={isPending} className="glass-button rounded-xl h-11 px-6">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isEditMode ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            <>{isEditMode ? 'Update Invoice' : 'Create Invoice'}</>
          )}
        </Button>
      </div>
    </form>
  );
}

