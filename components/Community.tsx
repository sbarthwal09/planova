import {Home, Lightbulb, Ruler} from "lucide-react";

const uses = [
    {
        icon: Home,
        title: "Imagine a home",
        description: "Explore how a floor plan could look as a rendered space.",
    },
    {
        icon: Ruler,
        title: "Visualize a design",
        description: "Turn a 2D plan into a visual starting point for an architectural project.",
    },
    {
        icon: Lightbulb,
        title: "Explore ideas",
        description: "Use a visualization to think through the possibilities of a space.",
    },
];

const Community = () => {
    return (
        <section id="community" aria-labelledby="community-heading" className="mx-auto max-w-5xl px-6 py-16">
            <div className="text-center">
                <h2 id="community-heading" className="text-3xl font-semibold">Imagine spaces with Planova</h2>
                <p className="mt-3 text-gray-600">Ways people can use Planova to bring floor plans to life.</p>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
                {uses.map(({icon: Icon, title, description}) => (
                    <article key={title} className="rounded-2xl border border-gray-200 bg-background p-6">
                        <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                        <h3 className="mt-4 font-semibold">{title}</h3>
                        <p className="mt-2 text-sm text-gray-600">{description}</p>
                    </article>
                ))}
            </div>
            <p className="mt-6 text-center text-sm text-gray-600">Community achievements and ratings are not available yet.</p>
        </section>
    );
};

export default Community;