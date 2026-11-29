import {Check} from "lucide-react";

const plans = [
    {
        name: "Free",
        price: "$0",
        description: "Explore Planova at your own pace.",
        features: ["5 render credits per month", "2D floor plan uploads", "AI-generated 3D photorealistic rendering"],
    },
    {
        name: "Paid",
        price: "$9",
        description: "For more room to create.",
        features: ["100 render credits per month", "2D floor plan uploads", "AI-generated photorealistic rendering", "More credits for ongoing projects"],
    },
];

const Pricing = () => {
    return (
        <section id="pricing" aria-labelledby="pricing-heading" className="mx-auto max-w-5xl px-6 py-16">
            <div className="text-center">
                <h2 id="pricing-heading" className="text-3xl font-semibold">Choose your plan</h2>
                <p className="mt-3 text-gray-600">Explore a sample of how Planova pricing could work.</p>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
                {plans.map((plan) => (
                    <article key={plan.name} className="rounded-2xl border border-gray-200 bg-background p-8">
                        <h3 className="text-xl font-semibold">{plan.name}</h3>
                        <p className="mt-2 text-sm text-gray-600">{plan.description}</p>
                        <p className="mt-6"><span className="text-4xl font-semibold">{plan.price}</span> <span className="text-gray-600">/ month</span></p>
                        <ul className="mt-6 space-y-3">
                            {plan.features.map((feature) => (
                                <li key={feature} className="flex items-start gap-2 text-sm">
                                    <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                        {plan.name === "Paid" && <p className="mt-6 text-sm font-medium">Free trial option: details to be confirmed.</p>}
                    </article>
                ))}
            </div>
            <p className="mt-6 text-center text-sm text-gray-600">Illustrative pricing and credits only; plans and trial are not yet available.</p>
        </section>
    );
};

export default Pricing;