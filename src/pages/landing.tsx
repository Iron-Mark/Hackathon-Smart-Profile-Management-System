import { Link } from 'react-router-dom'
import {
  Github,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { MetricStrip } from '@/components/layout/MetricStrip'
import { ThemeToggle } from '@/components/ThemeToggle'

const publicDemoFacts = [
  {
    question: 'What is Smart Profile Management System?',
    answer:
      'A restored 7th CCIS Hackathon showcase for faculty credential uploads, admin review, and approval tracking.',
  },
  {
    question: 'Can anyone try the public demo?',
    answer:
      'Yes. Visitors can use seeded reviewer accounts or register a browser-local faculty account with any valid email.',
  },
  {
    question: 'Where is public demo data stored?',
    answer:
      'Demo data stays in your browser. Accounts, submissions, audit logs, and uploaded file metadata are stored locally.',
  },
  {
    question: 'Should visitors upload real faculty records?',
    answer:
      'No. The public showcase is for generated sample files only, not real IDs, transcripts, licenses, or private records.',
  },
  {
    question: 'Does the GitHub Pages demo need backend or OpenAI secrets?',
    answer:
      'No. The public build runs in demo mode with deterministic browser-local data and fallback AI/OCR behavior.',
  },
  {
    question: 'Who maintains the restored public demo?',
    answer:
      'Mark Siazon is the sole maintainer of the restored public demo and repository.',
  },
  {
    question: 'Who built the original 7th CCIS Hackathon project?',
    answer:
      'The past initial hackathon team was Team 2nd Choice: Mark Siazon, Charles Nathaniel Togle, and Alexa San Jose.',
  },
]

const workflowSteps = [
  {
    title: 'Faculty upload',
    description: 'Add a generated credential sample.',
  },
  {
    title: 'Admin review',
    description: 'Approve or return the document.',
  },
  {
    title: 'Profile proof',
    description: 'Build a faculty profile from approved records.',
  },
]

const sampleDocuments = [
  {
    title: 'Certificate',
    fileName: 'sample-certificate.svg',
  },
  {
    title: 'Transcript',
    fileName: 'sample-transcript.svg',
  },
  {
    title: 'Diploma',
    fileName: 'sample-diploma.svg',
  },
  {
    title: 'Faculty CV',
    fileName: 'sample-cv.svg',
  },
  {
    title: 'Research Summary',
    fileName: 'sample-research-summary.svg',
  },
]

const reviewerStats = [
  { label: 'Seeded roles', value: '2' },
  { label: 'Sample credential types', value: '5' },
  { label: 'Private services required', value: '0' },
]

export default function Landing() {
  const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}${fileName}`
  const samplePath = (fileName: string) => `${import.meta.env.BASE_URL}demo-samples/${fileName}`

  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <section className="relative flex min-h-[min(86dvh,54rem)] items-center bg-hero px-5 py-16 text-hero-foreground sm:px-8 lg:px-12">
        <div className="relative mx-auto grid w-full max-w-7xl gap-10">
          <nav aria-label="Public demo navigation" className="flex flex-wrap items-center justify-between gap-4">
            <Link to="/" className="inline-flex min-h-11 items-center gap-3 rounded-md text-sm font-semibold text-hero-foreground">
              <img className="h-10 w-10 rounded-md bg-hero-foreground/95 object-contain p-1" alt="FPMS logo" src={assetPath('fav-icon.png')} />
              <span>Smart Profile</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <ThemeToggle className="text-hero-foreground hover:bg-hero-foreground/15 hover:text-hero-foreground" />
              <Button asChild variant="secondary" size="sm">
                <Link to="/auth/login">Sign in</Link>
              </Button>
            </div>
          </nav>

          <div className="max-w-4xl pt-10">
            <Badge className="mb-5 border-hero-foreground/30 bg-hero-foreground/15 text-hero-foreground">
              Browser-local demo mode
            </Badge>
            <h1 className="max-w-4xl text-4xl font-bold leading-tight tracking-normal sm:text-5xl lg:text-6xl">
              CCIS Smart Faculty Profile Management System
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-hero-foreground/85 sm:text-lg">
              A public demo for faculty credential review. Try seeded accounts with
              fictional sample files; no backend setup is needed.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="min-h-11 bg-hero-foreground text-hero hover:bg-hero-foreground/90">
                <Link to="/auth/login?demo=faculty">
                  Start demo
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-h-11 border-hero-foreground/40 bg-hero-foreground/10 text-hero-foreground hover:bg-hero-foreground/20 hover:text-hero-foreground">
                <Link to="/auth/register">Register</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <MetricStrip
            items={reviewerStats.map((stat) => ({
              label: stat.label,
              value: stat.value,
            }))}
          />
        </div>
      </section>

      <section className="bg-background px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-3xl font-bold tracking-normal">From upload to faculty profile</h2>
            <p className="mt-3 text-muted-foreground">
              Try document review and profile building with fictional demo data.
            </p>
          </div>
          <ol className="divide-y divide-border">
            {workflowSteps.map((step, index) => (
              <li key={step.title} className="flex gap-4 py-5 sm:gap-6">
                <span className="w-8 shrink-0 text-lg font-semibold tabular-nums text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-muted/40 px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h2 className="text-3xl font-bold tracking-normal">Sample files</h2>
              <p className="mt-3 text-muted-foreground">
                Fictional documents for testing upload and review.
              </p>
            </div>
          </div>
          <ul className="divide-y divide-border">
            {sampleDocuments.map((document) => (
              <li key={document.fileName} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
                <img
                  src={samplePath(document.fileName)}
                  alt={`${document.title} sample preview`}
                  className="h-16 w-24 shrink-0 rounded-md object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{document.title}</p>
                </div>
                <a className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:text-primary/80" href={samplePath(document.fileName)} download={document.fileName}>
                  Download sample {document.title.toLowerCase()}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-background px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-3xl">
            <h2 className="text-3xl font-bold tracking-normal">Public demo facts</h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {publicDemoFacts.map((fact) => (
              <AccordionItem key={fact.question} value={fact.question} className="border-border">
                <AccordionTrigger className="py-4 text-left text-base font-medium hover:no-underline">
                  {fact.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-[65ch] text-muted-foreground leading-6">
                  {fact.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="secondary">
              <a href={assetPath('answers.md')}>
                Project facts
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={assetPath('llms.txt')}>llms.txt</a>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background px-5 py-10 text-sm text-muted-foreground sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <img src={assetPath('fav-icon.png')} alt="Smart Profile logo" className="h-10 w-10 rounded-md object-contain" />
            <div>
              <p className="font-semibold text-foreground">Smart Profile Management System</p>
              <p>Maintained by Mark Siazon. Original 7th CCIS Hackathon entry by Team 2nd Choice.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/auth/login" className="inline-flex min-h-11 items-center hover:text-foreground">Faculty Portal</Link>
            <Link to="/auth/login" className="inline-flex min-h-11 items-center hover:text-foreground">Admin Login</Link>
            <a href="https://github.com/Iron-Mark/Hackathon-Smart-Profile-Management-System" className="inline-flex min-h-11 items-center gap-2 hover:text-foreground">
              <Github className="h-4 w-4" />
              Repository
            </a>
          </div>
        </div>
      </footer>
    </main>
  )
}
