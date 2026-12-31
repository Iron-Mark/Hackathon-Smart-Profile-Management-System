import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Github,
} from 'lucide-react'
import { MockFrame } from 'react-mockframe'
import 'react-mockframe/styles/mockframe-iphones.css'
import 'react-mockframe/styles/mockframe-laptops.css'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { ThemeToggle } from '@/components/ThemeToggle'

const profileFaqs = [
  {
    question: 'How do faculty submit credentials?',
    answer:
      'Open Uploaded Files. Choose a category, then select or drop a file. The submission appears in the review queue as Pending.',
  },
  {
    question: 'Which file types can I upload?',
    answer:
      'Upload JPG, PNG, GIF, SVG, PDF, DOC, or DOCX files up to 2 MB each.',
  },
  {
    question: 'What do the review statuses mean?',
    answer:
      'Pending submissions await review. Approved credentials appear on the faculty profile. Returned submissions need follow-up from the faculty member.',
  },
  {
    question: 'What can I add to a faculty profile?',
    answer:
      'Add education, work experience, and professional development details. Approved credentials appear alongside them.',
  },
  {
    question: 'Is this connected to official university records?',
    answer:
      'No. This public site stores showcase data in your browser. It does not connect to university systems. Use the sample files only. Do not upload real IDs, transcripts, or other private records.',
  },
  {
    question: 'Who maintains Smart Profile today?',
    answer:
      'Mark Siazon maintains Smart Profile and does most of its current development. Team 2nd Choice built the original 7th CCIS Hackathon project: Mark Siazon, Charles Nathaniel Togle, and Alexa San Jose.',
  },
]

const workflowSteps = [
  {
    role: 'Faculty',
    title: 'Submit a credential',
    description: 'Upload a certificate, transcript, or CV.',
  },
  {
    role: 'Administrator',
    title: 'Review the submission',
    description: 'Approve it or return it for changes.',
  },
  {
    role: 'Faculty profile',
    title: 'Show approved credentials',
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

export default function Landing() {
  const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}${fileName}`
  const samplePath = (fileName: string) => `${import.meta.env.BASE_URL}demo-samples/${fileName}`
  const [isScrolled, setIsScrolled] = useState(false)
  const [selectedSample, setSelectedSample] =
    useState<(typeof sampleDocuments)[number] | null>(null)

  useEffect(() => {
    const updateScrollState = () => {
      const nextState = window.scrollY > 8
      setIsScrolled((currentState) => currentState === nextState ? currentState : nextState)
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })

    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  return (
    <>
      <nav
        aria-label="Public demo navigation"
        data-scrolled={isScrolled}
        className={`fixed inset-x-0 top-0 z-50 border-b px-5 py-2 transition-colors duration-200 sm:px-8 lg:px-12 ${
          isScrolled
            ? 'border-border/70 bg-background/95 text-foreground shadow-sm backdrop-blur-sm'
            : 'border-transparent bg-transparent text-hero-foreground'
        }`}
      >
        <div className="mx-auto flex min-h-12 w-full max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link to="/" className="inline-flex min-h-11 items-center gap-3 rounded-md text-sm font-semibold">
            <img className="h-10 w-10 rounded-md bg-hero-foreground/95 object-contain p-1" alt="FPMS logo" src={assetPath('fav-icon.png')} />
            <span>Smart Profile</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle
              className={isScrolled
                ? 'text-foreground hover:bg-muted hover:text-foreground'
                : 'text-hero-foreground hover:bg-hero-foreground/15 hover:text-hero-foreground'}
            />
            <Button asChild variant={isScrolled ? 'ghost' : 'secondary'} size="sm">
              <Link to="/auth/login">Sign in</Link>
            </Button>
          </div>
        </div>
      </nav>
      <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <section className="relative isolate flex min-h-[min(86dvh,54rem)] items-center bg-hero px-5 py-16 text-hero-foreground sm:px-8 lg:px-12">
        {/* Photo by Vitaly Gariev on Unsplash, used under the Unsplash License. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-left bg-cover bg-no-repeat opacity-90"
          style={{
            backgroundImage: `url("${assetPath('hero-faculty.webp')}")`,
            transform: 'scaleX(-1)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-hero via-hero/95 to-hero/68 sm:to-hero/60 lg:to-hero/38"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl">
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

      <section className="bg-muted/30 px-5 py-16 sm:px-8 lg:px-12">
        <div className="workflow-showcase-grid mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="max-w-xl text-3xl font-bold tracking-normal sm:text-4xl">
              Faculty profile management
            </h2>
            <p className="mt-3 max-w-[42ch] text-muted-foreground">
              Keep credentials, education, and experience together.
            </p>
            <ol className="mt-7 space-y-7">
              {workflowSteps.map((step, index) => (
                <li key={step.title} className="flex min-w-0 gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold tabular-nums text-primary"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">{step.role}</p>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight">{step.title}</h3>
                    {step.description ? (
                      <p className="mt-1 max-w-[32ch] text-sm leading-6 text-muted-foreground">
                        {step.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <figure className="mx-auto w-full max-w-[38rem] lg:justify-self-end xl:max-w-none">
            <div className="workflow-device-pair">
              <MockFrame
                className="workflow-device-pair__laptop"
                color="space-black"
                device="MacBook Pro"
                hideNotch
                width={960}
                height={624}
                style={{ margin: 0 }}
              >
                <img
                  src={assetPath('workflow-approvals-macbook.webp')}
                  alt="Faculty credential approvals open on a MacBook Pro."
                  width="960"
                  height="624"
                  loading="lazy"
                  decoding="async"
                  className="workflow-device-pair__screen workflow-device-pair__screen--light"
                />
                <img
                  src={assetPath('workflow-approvals-macbook-dark.webp')}
                  alt="Faculty credential approvals open on a MacBook Pro."
                  width="960"
                  height="624"
                  loading="lazy"
                  decoding="async"
                  className="workflow-device-pair__screen workflow-device-pair__screen--dark"
                />
              </MockFrame>
              <MockFrame
                className="workflow-device-pair__phone"
                color="black"
                device="iPhone 17"
                style={{ margin: 0 }}
              >
                <img
                  src={assetPath('workflow-approvals-mobile.webp')}
                  alt="The same approvals queue open on an iPhone."
                  width="402"
                  height="874"
                  loading="lazy"
                  decoding="async"
                  className="workflow-device-pair__screen workflow-device-pair__screen--light"
                />
                <img
                  src={assetPath('workflow-approvals-mobile-dark.webp')}
                  alt="The same approvals queue open on an iPhone."
                  width="402"
                  height="874"
                  loading="lazy"
                  decoding="async"
                  className="workflow-device-pair__screen workflow-device-pair__screen--dark"
                />
              </MockFrame>
            </div>
          </figure>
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
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {sampleDocuments.map((document) => (
              <li key={document.fileName}>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-auto min-h-0 w-full flex-col items-stretch justify-start gap-0 whitespace-normal rounded-lg bg-transparent px-2 py-3 text-left font-normal text-foreground transition-opacity duration-150 hover:bg-transparent hover:opacity-80 dark:hover:bg-transparent"
                  onClick={() => setSelectedSample(document)}
                >
                  <img
                    src={samplePath(document.fileName)}
                    alt=""
                    aria-hidden="true"
                    className="aspect-[4/3] w-full object-contain"
                    loading="lazy"
                  />
                  <span className="px-1 pt-3 font-medium">{document.title}</span>
                  <span className="px-1 pb-1 pt-1 text-xs text-muted-foreground">
                    View sample
                  </span>
                </Button>
              </li>
            ))}
          </ul>
          <Dialog
            open={selectedSample !== null}
            onOpenChange={(open) => {
              if (!open) setSelectedSample(null)
            }}
          >
            <DialogContent className="max-w-3xl border-0">
              {selectedSample && (
                <>
                  <DialogHeader>
                    <DialogTitle>{selectedSample.title} sample preview</DialogTitle>
                  </DialogHeader>
                  <img
                    src={samplePath(selectedSample.fileName)}
                    alt={`${selectedSample.title} sample preview`}
                    className="max-h-[65dvh] w-full object-contain"
                  />
                  <DialogFooter>
                    <Button asChild>
                      <a
                        href={samplePath(selectedSample.fileName)}
                        download={selectedSample.fileName}
                      >
                        Download sample {selectedSample.title.toLowerCase()}
                      </a>
                    </Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </section>

      <section className="bg-background px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[minmax(15rem,0.8fr)_minmax(0,1.5fr)] lg:gap-16">
          <div className="max-w-md">
            <h2 className="text-2xl font-bold tracking-normal sm:text-3xl">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-muted-foreground">
              For faculty submitting credentials and administrators reviewing them.
            </p>
          </div>
          <Accordion type="single" collapsible className="w-full space-y-1">
            {profileFaqs.map((fact) => (
              <AccordionItem key={fact.question} value={fact.question} className="border-0">
                <AccordionTrigger className="gap-4 py-5 text-left text-base font-medium hover:text-primary hover:no-underline sm:text-lg">
                  {fact.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-[65ch] pb-5 text-muted-foreground leading-6">
                  {fact.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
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
    </>
  )
}
