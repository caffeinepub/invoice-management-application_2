import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetAllInvoices } from '../hooks/useQueries';
import Header from '../components/Header';
import InvoiceList from '../components/InvoiceList';
import InvoiceForm from '../components/InvoiceForm';
import InvoiceDetail from '../components/InvoiceDetail';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

type View = 'list' | 'create' | 'edit' | 'detail';

export default function Dashboard() {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: invoices = [], isLoading } = useGetAllInvoices();

  const [view, setView] = useState<View>('list');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<bigint | null>(null);

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const handleCreateNew = () => {
    setSelectedInvoiceId(null);
    setView('create');
  };

  const handleEdit = (id: bigint) => {
    setSelectedInvoiceId(id);
    setView('edit');
  };

  const handleView = (id: bigint) => {
    setSelectedInvoiceId(id);
    setView('detail');
  };

  const handleBack = () => {
    setSelectedInvoiceId(null);
    setView('list');
  };

  const handleFormSuccess = () => {
    setView('list');
    setSelectedInvoiceId(null);
  };

  return (
    <div className="flex min-h-screen flex-col gradient-glass-bg">
      {/* Decorative glass orbs */}
      <div className="fixed top-40 right-20 w-96 h-96 bg-primary/8 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="fixed bottom-40 left-20 w-80 h-80 bg-accent/8 rounded-full blur-3xl pointer-events-none animate-float" style={{ animationDelay: '1.5s' }} />
      
      <Header onLogout={handleLogout} />

      <main className="flex-1 relative z-10">
        <div className="container mx-auto px-4 py-8">
          {view === 'list' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-4xl font-bold tracking-tight text-foreground">
                    Invoices
                  </h1>
                  <p className="text-muted-foreground mt-2 text-lg">
                    Manage and track all your invoices
                  </p>
                </div>
                <Button onClick={handleCreateNew} size="lg" className="glass-button rounded-xl h-12">
                  <Plus className="mr-2 h-5 w-5" />
                  New Invoice
                </Button>
              </div>

              <InvoiceList
                invoices={invoices}
                isLoading={isLoading}
                onView={handleView}
                onEdit={handleEdit}
              />
            </div>
          )}

          {(view === 'create' || view === 'edit') && (
            <div className="animate-fade-in">
              <InvoiceForm
                invoiceId={selectedInvoiceId}
                onSuccess={handleFormSuccess}
                onCancel={handleBack}
              />
            </div>
          )}

          {view === 'detail' && selectedInvoiceId && (
            <div className="animate-fade-in">
              <InvoiceDetail
                invoiceId={selectedInvoiceId}
                onBack={handleBack}
                onEdit={() => handleEdit(selectedInvoiceId)}
              />
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 glass-card border-t py-6 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2025. Built with{' '}
          <span className="text-primary">♥</span>
          {' '}using{' '}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}

