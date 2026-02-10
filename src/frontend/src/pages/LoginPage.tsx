import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { FileText, Loader2, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gradient-glass-bg px-4 overflow-hidden">
      {/* Decorative glass orbs */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      
      <div className="relative w-full max-w-md space-y-8 text-center animate-fade-in z-10">
        <div className="flex flex-col items-center gap-6">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl glass-card accent-glow">
            <FileText className="h-12 w-12 text-primary" />
            <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-primary animate-pulse" />
          </div>
          
          <div className="space-y-3">
            <h1 className="text-5xl font-bold tracking-tight text-foreground text-glow">
              Invoice Manager
            </h1>
            <p className="text-lg text-muted-foreground">
              Create, manage, and export professional invoices
            </p>
          </div>
        </div>

        <div className="space-y-6 glass-card rounded-2xl p-8">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Welcome</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sign in to access your invoices and start managing your business finances with ease
            </p>
          </div>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="w-full glass-button text-base font-medium h-12 rounded-xl"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground backdrop-blur-sm">
          Secure authentication powered by Internet Identity
        </p>
      </div>
    </div>
  );
}

