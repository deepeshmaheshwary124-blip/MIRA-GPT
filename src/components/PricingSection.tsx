import { PLANS } from '../config/plans'


interface PricingSectionProps {
  onViewFullPricing?: () => void
}

export default function PricingSection({ onViewFullPricing }: PricingSectionProps) {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-32 border-t border-border">
      <div className="blur-reveal mb-12 text-center">
        <span className="text-xs font-medium tracking-[0.25em] text-muted uppercase">
          Pricing
        </span>
        <h2 className="mt-4 text-3xl sm:text-5xl font-light leading-tight">
          Create more. <span className="italic text-accent">Advertise better.</span>
        </h2>
        <p className="mt-4 text-muted text-sm sm:text-base max-w-md mx-auto">
          Start free. Upgrade when you need more creative power.
        </p>
      </div>

      <div className="blur-reveal grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`glass rounded-2xl p-6 sm:p-8 text-center relative ${
              plan.recommended ? 'border-accent/30' : ''
            }`}
          >
            {plan.recommended && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-medium tracking-wider uppercase text-bg bg-accent rounded-full px-3 py-1">
                Recommended
              </span>
            )}
            <h3 className="text-xl font-light mb-1">{plan.name}</h3>
            <div className="my-4">
              <span className="text-3xl font-light">${plan.price.monthly}</span>
              <span className="text-muted text-sm">/mo</span>
            </div>
            <p className="text-sm text-muted mb-4">{plan.generations} generations/mo</p>
            <ul className="space-y-2 mb-6 text-left">
              {plan.features.slice(0, 4).map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted">
                  <span className="text-accent mt-0.5">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="blur-reveal text-center mt-8">
        <button
          onClick={onViewFullPricing}
          className="text-sm text-accent hover:text-[#d4775a] transition-colors duration-300 active:scale-95"
        >
          View full pricing →
        </button>
      </div>
    </div>
  )
}
