import {
    Code,
    Camera,
    Users,
    Mail,
    ArrowUpRight,
} from "lucide-react";

const Footer = () => {
    return (
        <footer className="border-t border-gray-200 bg-background text-foreground">

            {/* Main Footer */}
            <div className="mx-auto max-w-7xl px-6 py-14">

                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Brand Section */}
                    <div>
                        <div className="mt-5 flex items-center gap-4">
                            <a
                                href="#"
                                aria-label="Developer community"
                                className="text-gray-500 transition hover:text-primary"
                            >
                                <Code size={19} />
                            </a>

                            <a
                                href="#"
                                aria-label="Instagram"
                                className="text-gray-500 transition hover:text-primary"
                            >
                                <Camera size={19} />
                            </a>

                            <a
                                href="#"
                                aria-label="LinkedIn"
                                className="text-gray-500 transition hover:text-primary"
                            >
                                <Users size={19} />
                            </a>

                            <a
                                href="mailto:hello@planova.com"
                                aria-label="Email"
                                className="text-gray-500 transition hover:text-primary"
                            >
                                <Mail size={19} />
                            </a>
                        </div>
                    </div>

                    {/* Product Links */}
                    <div>
                        <h3 className="mb-5 font-semibold">Product</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li>
                                <a href="#upload" className="hover:text-primary">
                                    Get Started
                                </a>
                            </li>
                            <li>
                                <a href="#features" className="hover:text-primary">
                                    Features
                                </a>
                            </li>
                            <li>
                                <a href="#how-it-works" className="hover:text-primary">
                                    How It Works
                                </a>
                            </li>
                            <li>
                                <a href="#gallery" className="hover:text-primary">
                                    Design Gallery
                                </a>
                            </li>
                            <li>
                                <a href="#pricing" className="hover:text-primary">
                                    Pricing
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="mb-5 font-semibold">Resources</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            <li>
                                <a href="#guide" className="hover:text-primary">
                                    User Guide
                                </a>
                            </li>
                            <li>
                                <a href="#faq" className="hover:text-primary">
                                    FAQs
                                </a>
                            </li>
                            <li>
                                <a href="#blog" className="hover:text-primary">
                                    Blog
                                </a>
                            </li>
                            <li>
                                <a href="#support" className="hover:text-primary">
                                    Help Center
                                </a>
                            </li>
                            <li>
                                <a href="#contact" className="hover:text-primary">
                                    Contact Us
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h3 className="mb-5 font-semibold">
                            Stay Inspired
                        </h3>

                        <p className="mb-4 text-sm leading-6 text-gray-600">
                            Get the latest design inspiration,
                            product updates, and architectural trends.
                        </p>

                        <form
                            onSubmit={(e) => e.preventDefault()}
                            className="flex flex-col gap-3"
                        >
                            <input
                                type="email"
                                placeholder="Enter your email"
                                required
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none transition focus:border-primary"
                            />

                            <button
                                type="submit"
                                className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                            >
                                Subscribe
                                <ArrowUpRight size={16} />
                            </button>
                        </form>
                    </div>

                </div>

                {/* Bottom Footer */}
                <div className="mt-12 border-t border-gray-200 pt-6">

                    <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

                        <p className="text-sm text-gray-500">
                            © {new Date().getFullYear()} Planova. All rights reserved.
                        </p>

                        <div className="flex flex-wrap justify-center gap-5 text-sm text-gray-500">
                            <a href="#privacy" className="hover:text-primary">
                                Privacy Policy
                            </a>
                            <a href="#terms" className="hover:text-primary">
                                Terms of Service
                            </a>
                            <a href="#cookies" className="hover:text-primary">
                                Cookie Policy
                            </a>
                        </div>

                        <p className="flex items-center gap-1 text-sm text-gray-500">
                            sbarthwal09
                        </p>

                    </div>
                </div>

            </div>
        </footer>
    );
};

export default Footer;
