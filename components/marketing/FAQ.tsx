import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'Is this actual legal advice?',
    answer:
      'No. ContractGuard provides AI-powered informational analysis to help you understand potential risks in your contracts. It is not a substitute for professional legal advice from a qualified attorney. Always consult a lawyer for important contracts.',
  },
  {
    question: 'How accurate is the AI analysis?',
    answer:
      'Our AI is trained on commercial law patterns and achieves high accuracy on common contract risks like auto-renewals, liability caps, and IP clauses. However, no AI is perfect — use our analysis as a starting point, not the final word.',
  },
  {
    question: 'Is my contract data private and secure?',
    answer:
      'Yes. By default, we analyze your contract in memory and do not store the text. You can opt in to save analyses to your dashboard. All data is encrypted in transit and at rest. We never sell your data.',
  },
  {
    question: 'What file formats do you support?',
    answer:
      'We support PDF, DOCX, and TXT files up to 25MB. You can also paste contract text directly. Scanned PDFs are processed with OCR, though text-based PDFs work best.',
  },
  {
    question: 'Can it handle contracts in other languages?',
    answer:
      'Yes. Our AI can analyze contracts in most major languages including Spanish, French, German, and Portuguese. Results are provided in English for clarity.',
  },
  {
    question: 'What happens to my contract after analysis?',
    answer:
      'For anonymous users, analysis results expire after 24 hours. Logged-in users can choose to save analyses to their dashboard. Raw contract text is never stored unless you explicitly opt in.',
  },
];

export function FAQ() {
  return (
    <section className="bg-background px-4 py-20 sm:px-8" id="faq">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-center text-3xl font-extrabold tracking-tight">
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left font-medium">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-text-secondary">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export { faqs };
