
import {
    ImageIcon,
    Sparkles,
    Layers,
} from "lucide-react";

const features = [
    {
        icon: ImageIcon,
        title: "Upload a floor plan",
        description:
            "Upload or drag and drop an image of your 2D floor plan. Supports images up to 10 MB.",
    },
    {
        icon: Sparkles,
        title: "Generate a visualization",
        description:
            "Planova uses AI to transform your 2D floor plan into a realistic 3D architectural render.",
    },
    {
        icon: Layers,
        title: "Revisit your projects",
        description:
            "Access your saved projects anytime and view your generated architectural designs again.",
    },
];

const Product = () => {
    return (
        <section
            id="product"
            aria-labelledby="product-heading"
            className="product"
        >
            {/* Section Header */}
            <div className="product-header">
                <span className="product-eyebrow">
                    HOW IT WORKS
                </span>

                <h2
                    id="product-heading"
                    className="product-heading"
                >
                    From floor plan to visualization
                </h2>

                <p className="product-description">
                    Planova makes it easy to turn your 2D floor plans
                    into beautiful 3D architectural visualizations using AI.
                </p>
            </div>

            {/* Features */}
            <ol className="product-features">
                {features.map(({ icon: Icon, title, description }, index) => (
                    <li
                        key={title}
                        className="product-feature"
                    >
                        <div className="product-icon">
                            <Icon className="product-icon-image" aria-hidden="true" />
                        </div>

                        <h3 className="product-feature-title">
                            <span className="product-feature-number">
                                0{index + 1}.
                            </span>
                            {title}
                        </h3>

                        <p className="product-feature-description">
                            {description}
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    );
};

export default Product;
