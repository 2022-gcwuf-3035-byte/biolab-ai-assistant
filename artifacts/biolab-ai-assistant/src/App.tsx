import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ArrowRight, Beaker, Check, ClipboardList, FlaskConical, RotateCcw, Sparkles, TestTube2 } from 'lucide-react';
import { useState } from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

type FormState = {
  experimentName: string;
  aim: string;
  materials: string;
  observations: string;
};

const initialForm: FormState = {
  experimentName: '',
  aim: '',
  materials: '',
  observations: '',
};

const reportSections = [
  {
    title: 'Principle',
    body: 'Biochemical investigations use observable changes to connect a laboratory action with a molecular explanation. In this experiment, the observations are interpreted against the expected behavior of the selected sample and reagent system.',
  },
  {
    title: 'Procedure',
    body: 'The materials were arranged on a clean work surface. The experiment was carried out carefully according to the practical instructions, with measurements recorded as they were observed. The sample was compared with the appropriate reference or control wherever relevant.',
  },
  {
    title: 'Precautions',
    body: 'Use clean, labelled glassware and calibrated measuring equipment. Handle reagents with care, avoid cross-contamination, record readings immediately, and dispose of biological or chemical waste according to laboratory guidelines.',
  },
  {
    title: 'Conclusion',
    body: 'The experiment was completed successfully and the recorded observations provide evidence for the stated aim. Any small variation may be attributed to measurement uncertainty, handling technique, or changes in sample conditions.',
  },
];

const vivaQuestions = [
  ['What is the aim of this experiment?', 'The aim is to investigate the selected biochemical process and relate the observed result to its underlying principle.'],
  ['Why is a control or reference useful?', 'It provides a comparison point, helping us distinguish an experimental effect from a background change or handling error.'],
  ['Why should measurements be recorded immediately?', 'Immediate recording reduces recall errors and preserves the sequence and detail of the observation.'],
  ['What can cause variation in a laboratory result?', 'Pipetting, timing, temperature, contamination, reagent condition, and instrument precision can all contribute to variation.'],
  ['How can the experiment be improved?', 'Use consistent technique, repeat the measurement, include suitable controls, and report both the observation and its uncertainty.'],
];

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  placeholder,
  rows,
}: {
  id: keyof FormState;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  const InputElement = rows ? 'textarea' : 'input';

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold tracking-tight text-[hsl(var(--foreground))]">
          {label}
        </label>
        <span className="hidden text-[11px] text-[hsl(var(--muted-foreground))] sm:block">{hint}</span>
      </div>
      <InputElement
        id={id}
        data-testid={`input-${id}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="form-field min-h-12 w-full resize-y rounded-xl border bg-[hsl(var(--background))] px-4 py-3 text-sm leading-6 text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))]"
      />
      <span className="text-[11px] text-[hsl(var(--muted-foreground))] sm:hidden">{hint}</span>
    </div>
  );
}

function EmptyReport() {
  return (
    <div className="flex min-h-[510px] flex-col items-center justify-center rounded-2xl border border-dashed border-[hsl(var(--card-border))] bg-[hsl(var(--background))]/70 px-6 py-12 text-center">
      <div className="relative mb-6">
        <div className="absolute -inset-3 rounded-full border border-dashed border-[hsl(var(--accent))] opacity-70" />
        <div className="lab-mark flex h-16 w-16 items-center justify-center rounded-2xl">
          <ClipboardList size={29} strokeWidth={1.7} />
        </div>
      </div>
      <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[hsl(var(--primary))]">Awaiting your notes</p>
      <h2 data-testid="text-empty-report" className="max-w-xs font-serif text-2xl leading-tight text-[hsl(var(--foreground))]">
        Your report will take shape here.
      </h2>
      <p className="mt-3 max-w-sm text-sm leading-6 text-[hsl(var(--muted-foreground))]">
        Add the experiment details on the left, then generate a structured study draft for your lab notebook.
      </p>
      <div className="mt-7 flex items-center gap-2 text-xs font-medium text-[hsl(var(--muted-foreground))]">
        <span className="h-2 w-2 animate-[pulse-dot_2s_ease-in-out_infinite] rounded-full bg-[hsl(var(--accent))]" />
        Local workspace · no data leaves this page
      </div>
    </div>
  );
}

function GeneratedReport({ form }: { form: FormState }) {
  return (
    <div className="report-enter space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-[hsl(var(--card-border))] pb-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[hsl(var(--primary))]">
            <Check size={16} strokeWidth={2.5} />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">Draft assembled</span>
          </div>
          <h2 data-testid="text-report-title" className="font-serif text-3xl leading-tight text-[hsl(var(--foreground))]">
            {form.experimentName || 'Untitled experiment'}
          </h2>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">A clear starting point for your laboratory record.</p>
        </div>
        <div className="hidden rounded-full border border-[hsl(var(--card-border))] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--muted-foreground))] sm:block">
          Study draft
        </div>
      </div>

      {form.aim && (
        <div className="rounded-xl bg-[hsl(var(--muted))]/65 px-4 py-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--primary))]">Recorded aim</span>
          <p className="mt-1 text-sm leading-6 text-[hsl(var(--foreground))]">{form.aim}</p>
        </div>
      )}

      <div className="space-y-6">
        {reportSections.map((section) => (
          <section className="report-section" key={section.title} data-testid={`report-section-${section.title.toLowerCase()}`}>
            <h3 className="font-serif text-xl text-[hsl(var(--foreground))]">{section.title}</h3>
            <p className="mt-2 text-sm leading-7 text-[hsl(var(--muted-foreground))]">{section.body}</p>
          </section>
        ))}
      </div>

      <section className="border-t border-[hsl(var(--card-border))] pt-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">Oral review</p>
            <h3 className="mt-1 font-serif text-2xl text-[hsl(var(--foreground))]">Viva Questions with Answers</h3>
          </div>
          <span className="font-mono text-xs text-[hsl(var(--muted-foreground))]">05 prompts</span>
        </div>
        <div className="space-y-3">
          {vivaQuestions.map(([question, answer], index) => (
            <div className="rounded-xl border border-[hsl(var(--card-border))] bg-[hsl(var(--background))]/65 p-4" key={question} data-testid={`viva-question-${index + 1}`}>
              <p className="text-sm font-semibold leading-6 text-[hsl(var(--foreground))]">
                <span className="mr-2 font-mono text-xs text-[hsl(var(--primary))]">0{index + 1}</span>
                {question}
              </p>
              <p className="mt-2 pl-7 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{answer}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="border-t border-[hsl(var(--card-border))] pt-5">
        <p className="text-xs leading-5 text-[hsl(var(--muted-foreground))]">
          Note: This is a study draft. Compare each statement with your practical manual and your own recorded results before submission.
        </p>
      </div>
    </div>
  );
}

function Home() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [hasReport, setHasReport] = useState(false);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleGenerate = () => {
    setHasReport(true);
    window.requestAnimationFrame(() => {
      document.getElementById('report-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleClear = () => {
    setForm(initialForm);
    setHasReport(false);
  };

  return (
    <main className="app-shell">
      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-8 lg:px-10 lg:pt-8">
        <header className="page-enter flex items-center justify-between border-b border-[hsl(var(--border))] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-[4px_4px_0_hsl(var(--accent))]">
              <FlaskConical size={20} strokeWidth={1.8} />
            </div>
            <div>
              <p className="font-serif text-lg font-bold leading-none tracking-tight">BioLab</p>
              <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">AI assistant</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 text-xs font-medium text-[hsl(var(--muted-foreground))] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[hsl(var(--accent))]" />
            Student lab workspace
          </div>
        </header>

        <section className="page-enter mx-auto max-w-4xl pb-12 pt-14 text-center sm:pt-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))]/75 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">
            <Sparkles size={13} />
            From bench notes to a study draft
          </div>
          <h1 className="text-balance font-serif text-5xl leading-[0.96] tracking-[-0.04em] text-[hsl(var(--foreground))] sm:text-7xl">
            Make sense of your <span className="italic text-[hsl(var(--primary))]">experiment.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-[hsl(var(--muted-foreground))] sm:text-lg">
            A focused workspace for turning the details of your biochemistry practical into a clear, review-ready laboratory report.
          </p>
        </section>

        <div className="page-enter-delay grid items-start gap-7 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          <section className="rounded-2xl border border-[hsl(var(--card-border))] bg-[hsl(var(--card))]/90 p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex items-center gap-2 text-[hsl(var(--primary))]">
                  <TestTube2 size={17} />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">01 / Inputs</span>
                </div>
                <h2 className="font-serif text-2xl text-[hsl(var(--foreground))]">Set the scene</h2>
                <p className="mt-1.5 text-sm leading-6 text-[hsl(var(--muted-foreground))]">Start with what you know from the bench.</p>
              </div>
              <span className="hidden font-mono text-[10px] text-[hsl(var(--muted-foreground))] sm:block">LOCAL ONLY</span>
            </div>

            <div className="space-y-5">
              <Field id="experimentName" label="Experiment Name" hint="Required" value={form.experimentName} onChange={(value) => updateField('experimentName', value)} placeholder="e.g. Qualitative test for proteins" />
              <Field id="aim" label="Aim" hint="What are you investigating?" value={form.aim} onChange={(value) => updateField('aim', value)} placeholder="State the purpose of this practical in one or two sentences." rows={3} />
              <Field id="materials" label="Materials" hint="List tools and reagents" value={form.materials} onChange={(value) => updateField('materials', value)} placeholder="e.g. Test tubes, Biuret reagent, sample solution..." rows={4} />
              <Field id="observations" label="Observations / Results" hint="What did you notice?" value={form.observations} onChange={(value) => updateField('observations', value)} placeholder="Describe colour changes, readings, precipitates, or other results." rows={5} />
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-[hsl(var(--card-border))] pt-6 sm:flex-row">
              <button type="button" data-testid="button-generate-report" onClick={handleGenerate} className="primary-button flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[hsl(var(--primary))] px-5 py-3 text-sm font-bold text-[hsl(var(--primary-foreground))] shadow-[0_5px_0_rgba(27,75,65,0.18)]">
                Generate report
                <ArrowRight size={17} />
              </button>
              <button type="button" data-testid="button-clear-form" onClick={handleClear} className="outline-button flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[hsl(var(--border))] px-5 py-3 text-sm font-semibold text-[hsl(var(--muted-foreground))]">
                <RotateCcw size={15} />
                Clear form
              </button>
            </div>
          </section>

          <section id="report-panel" className="scroll-mt-6 rounded-2xl border border-[hsl(var(--card-border))] bg-[hsl(var(--card))]/90 p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="mb-6 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]">
                <Beaker size={16} strokeWidth={1.8} />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">02 / Report</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Your structured study draft</p>
              </div>
            </div>
            {hasReport ? <GeneratedReport form={form} /> : <EmptyReport />}
          </section>
        </div>

        <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-[hsl(var(--border))] pt-5 text-xs text-[hsl(var(--muted-foreground))] sm:flex-row">
          <p>Built for curious minds in the biochemistry lab.</p>
          <p className="font-mono text-[10px] uppercase tracking-widest">BioLab / 01</p>
        </footer>
      </div>
    </main>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;