import { useGetInvoice } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ArrowLeft, Download, Pencil } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { generateInvoicePDF } from '../lib/pdfGenerator';

interface InvoiceDetailProps {
  invoiceId: bigint;
  onBack: () => void;
  onEdit: () => void;
}

export default function InvoiceDetail({ invoiceId, onBack, onEdit }: InvoiceDetailProps) {
  const { data: invoice, isLoading } = useGetInvoice(invoiceId);

  const formatCurrency = (amount: bigint) => {
    return `$${(Number(amount) / 100).toFixed(2)}`;
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1_000_000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDownloadPDF = () => {
    if (invoice) {
      generateInvoicePDF(invoice);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <div className="glass-card rounded-2xl p-8">
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl glass-card mb-4">
          <ArrowLeft className="h-8 w-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground mb-6 text-lg">Invoice not found</p>
        <Button onClick={onBack} className="glass-button rounded-xl">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-10 w-10 rounded-xl glass-card hover:glass-card">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Invoice Details
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">View and manage invoice</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onEdit} className="rounded-xl glass-card hover:glass-card">
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button onClick={handleDownloadPDF} className="glass-button rounded-xl">
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-8">
        <div className="space-y-8">
          <div className="flex justify-between items-start flex-wrap gap-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">INVOICE</h2>
              <p className="text-xl text-primary font-semibold">#{invoice.invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground font-medium mb-1">Date</p>
              <p className="text-lg font-semibold">{formatDate(invoice.date)}</p>
            </div>
          </div>

          <Separator className="bg-border/30" />

          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Bill To</p>
            <p className="text-2xl font-semibold">{invoice.clientName}</p>
          </div>

          <div className="overflow-hidden rounded-xl glass-table">
            <Table>
              <TableHeader>
                <TableRow className="border-border/30 hover:bg-transparent">
                  <TableHead className="font-semibold text-foreground">Description</TableHead>
                  <TableHead className="text-right font-semibold text-foreground">Quantity</TableHead>
                  <TableHead className="text-right font-semibold text-foreground">Rate</TableHead>
                  <TableHead className="text-right font-semibold text-foreground">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item) => (
                  <TableRow key={item.id.toString()} className="border-border/30 hover:bg-primary/5 transition-colors">
                    <TableCell className="font-medium">{item.description}</TableCell>
                    <TableCell className="text-right">{item.quantity.toString()}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.rate)}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatCurrency(item.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-sm space-y-3 glass-card rounded-xl p-6">
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-base">
                <span className="text-muted-foreground">
                  Tax ({invoice.taxPercentage.toString()}%)
                </span>
                <span className="font-medium">{formatCurrency(invoice.taxAmount)}</span>
              </div>
              <Separator className="bg-border/30" />
              <div className="flex justify-between text-xl font-semibold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(invoice.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

