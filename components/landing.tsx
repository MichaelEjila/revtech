import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AUDIENCES, EXPERIENCES, PILLARS_COPY } from "@/lib/constants";

const facts = [
  { value: "2", lines: ["Days in", "Abuja"] },
  { value: "8", lines: ["Live", "experiences"] },
  { value: "Free", lines: ["To register"] },
];

export function LandingPage() {
  return (
    <div className="bg-background text-foreground">
      <header className="bg-[#d42e12] text-[#fbfbf8]">
        <div className="mx-auto max-w-6xl px-5 py-8 md:py-10">
          <div className="max-w-xl">
            <Link href="/" className="inline-block">
              <Image className="block h-11 w-auto" src="/nrs-logo.png" alt="Nigeria Revenue Service" width={148} height={44} priority />
            </Link>
            <p className="mt-4 font-heading text-sm font-medium text-white/80">Nigeria Revenue Service</p>
            <h1 className="mt-1">
              <Image className="block h-auto w-full max-w-[420px]" src="/revtech-logo.png" alt="RevTech Summit 2027" width={440} height={116} priority />
            </h1>
            <p className="mt-2 font-heading text-sm font-medium leading-relaxed text-white/90 md:text-base">
              <span className="whitespace-nowrap">Simpler for Taxpayers</span>
              {" · "}
              <span className="whitespace-nowrap">Smarter for NRS</span>
              {" · "}
              <span className="whitespace-nowrap">Sustain for Nigeria</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              <span className="block">22–23 April 2027 · Abuja</span>
              <span className="block">29–30 April is held only if the date has to move</span>
            </p>
          </div>
          <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            {facts.map((fact) => (
              <div key={fact.value} className="flex min-h-28 flex-col items-center justify-center rounded-xl border border-white/25 bg-white/10 px-2 py-4 text-center">
                <dt className="font-heading text-3xl font-semibold leading-none">{fact.value}</dt>
                <dd className="mt-2 text-xs leading-snug text-white/85">
                  {fact.lines.map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>
      <nav className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur" aria-label="Public">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-3 py-2">
          <a className="rounded-md px-3 py-2 font-heading text-sm font-medium text-foreground no-underline hover:bg-muted" href="#experiences">Experiences</a>
          <a className="rounded-md px-3 py-2 font-heading text-sm font-medium text-foreground no-underline hover:bg-muted" href="#attend">Who it’s for</a>
          <Button asChild className="ml-auto">
            <Link href="/register">Register</Link>
          </Button>
        </div>
      </nav>

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-8 pt-14 md:pt-20">
          <p className="font-heading text-sm font-semibold text-primary">Abuja · 22–23 April 2027</p>
          <h2 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-[1.08] tracking-tight text-balance md:text-6xl">
            Bring your tax problem. Leave with it solved.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            An annual summit where Nigeria uses NRS technology, speaks, and holds NRS to what it will fix next. Registration is free. Your pass is a QR code for the door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/register">Register for a pass <ArrowRight className="size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#experiences">See the eight experiences</a>
            </Button>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-5 py-10 md:grid-cols-3" aria-label="Three pillars">
          {PILLARS_COPY.map(([name, who, copy]) => (
            <Card key={name}>
              <CardHeader>
                <p className="font-heading text-sm font-medium text-primary">{who}</p>
                <CardTitle className="text-2xl uppercase tracking-wide">{name}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base text-foreground/80">{copy}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </section>

        <section id="experiences" className="scroll-mt-20 border-t border-border bg-muted/60">
          <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">Eight things you can do yourself</h2>
              <p className="mt-3 text-muted-foreground">Hands-on sessions. Demos use test data. Taxpayer records stay off the stage.</p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {EXPERIENCES.map(([name, copy, pillar], index) => (
                <Card key={name} className="bg-card">
                  <CardContent className="flex gap-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary">{index + 1}</span>
                    <div className="min-w-0">
                      <Badge>{pillar}</Badge>
                      <CardTitle className="mt-2">{name}</CardTitle>
                      <CardDescription className="mt-1 text-base">{copy}</CardDescription>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="attend" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
            <h2 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">Who should come</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {AUDIENCES.map(([audience, why, outcome]) => (
                <Card key={audience}>
                  <CardHeader>
                    <CardTitle>{audience}</CardTitle>
                    <CardDescription className="text-base">{why}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-3">
                    <p className="text-sm text-muted-foreground"><span className="font-heading font-medium text-foreground">They leave with. </span>{outcome}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16">
          <div className="flex flex-col gap-6 rounded-2xl bg-[#2e3438] px-6 py-8 text-[#fbfbf8] md:flex-row md:items-center md:justify-between md:px-10 md:py-10">
            <div className="max-w-xl">
              <h2 className="font-heading text-3xl font-semibold tracking-tight">Free to attend</h2>
              <p className="mt-2 text-white/75">Save the QR pass on your phone. That code is what you show at the door in Abuja.</p>
            </div>
            <Button asChild size="lg" variant="light" className="shrink-0">
              <Link href="/register">Register for a pass <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center">
          <Image className="block h-7 w-auto" src="/nrs-logo.png" alt="" width={96} height={28} />
          <p className="text-sm text-muted-foreground">RevTech Summit 2027 · 22–23 April · Abuja · Nigeria Revenue Service</p>
          <Link className="font-heading text-sm font-semibold text-primary no-underline sm:ml-auto" href="/admin">Planning hub</Link>
        </div>
      </footer>
    </div>
  );
}
