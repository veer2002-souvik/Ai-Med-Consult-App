import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-6 bg-muted/30">
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <SignIn
          appearance={{
            elements: {
              formButtonPrimary: 
                "bg-primary hover:bg-primary-hover text-sm normal-case",
              card: "shadow-lg border border-border bg-card",
              headerTitle: "text-foreground",
              headerSubtitle: "text-muted-foreground",
              socialButtonsBlockButton: "border-border text-foreground hover:bg-muted",
              dividerLine: "bg-border",
              dividerText: "text-muted-foreground",
              formFieldLabel: "text-foreground",
              formFieldInput: "bg-background border-border text-foreground focus:ring-primary focus:border-primary",
              footerActionText: "text-muted-foreground",
              footerActionLink: "text-primary hover:text-primary-hover"
            }
          }}
        />
      </div>
    </div>
  );
}
