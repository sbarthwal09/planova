import {
    Mail,
} from "lucide-react";

const Footer = () => {
    return (
        <footer className="border-t border-gray-200 bg-background text-foreground">

            {/* Main Footer */}
            <div className="mx-auto max-w-7xl px-6 py-14">

                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Brand Section */}
                    <div>
                        <div className="mt-5 flex items-center gap-4">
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
                                <a href="#product" className="hover:text-primary">
                                    Features
                                </a>
                            </li>
                            <li>
                                <a href="#product" className="hover:text-primary">
                                    How It Works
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
                            Newsletter subscriptions are currently unavailable.
                        </p>
                    </div>

                </div>

                {/* Bottom Footer */}
                <div className="mt-12 border-t border-gray-200 pt-6">

                    <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

                        <p className="text-sm text-gray-500">
                            © {new Date().getFullYear()} Planova. All rights reserved.
                        </p>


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
