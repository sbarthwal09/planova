import type { Route } from "./+types/home";
import { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import { ArrowRight, ArrowUpRight, Clock, Layers } from "lucide-react";
import Navbar from "../../components/Navbar";
import Button from "../../components/ui/Button";
import Upload from "../../components/upload";
import { createProject, getProjects } from "../../lib/puter.action";
import Footer from "../../components/Footer";
import Pricing from "../../components/Pricing";
import Product from "../../components/Product";
import Community from "../../components/Community";

export function meta({}: Route.MetaArgs) {
    return [
        { title: "Planova | AI Floor Plan Renderer" },
        {
            name: "description",
            content: "Turn 2D floor plans into photorealistic 3D architectural renders.",
        },
    ];
}

export const getVisualizerState = (project: DesignItem): VisualizerLocationState => ({
    initialImage: project.sourceImage,
    initialRender: project.renderedImage ?? null,
    name: project.name,
});

const COMMUNITY_EXAMPLE: DesignItem = {
    id: "community-example",
    name: "Sunlit Open Plan",
    sourceImage: "/rendered.png",
    renderedImage: "/rendered.png",
    timestamp: Date.parse("2026-11-20T00:00:00Z"),
    ownerId: null,
    isPublic: true,
};

type ProjectCardProps = {
    project: DesignItem;
    badge: "Private" | "Community";
    to: string;
    state?: VisualizerLocationState;
    author?: string;
    external?: boolean;
};

const ProjectCard = ({project, badge, to, state, author, external = false}: ProjectCardProps) => {
    const image = project.renderedImage || project.sourceImage;

    const content = (
        <>
            <div className="preview">
                <img src={image} alt={project.name ?? "Project"} />
                <div className="badge">
                    <span>{badge}</span>
                </div>
            </div>
            <div className="card-body">
                <div>
                    <h3>{project.name ?? "Untitled project"}</h3>
                    <div className="meta">
                        <Clock size={12} />
                        <span>{new Date(project.timestamp).toLocaleDateString()}</span>
                        {author && <span>By {author}</span>}
                    </div>
                </div>
                <div className="arrow">
                    <ArrowUpRight size={18} />
                </div>
            </div>
        </>
    );

    if (external) {
        return (
            <a href={to} target="_blank" rel="noreferrer" className="project-card group">
                {content}
            </a>
        );
    }

    return (
        <Link to={to} state={state} className="project-card group">
            {content}
        </Link>
    );
};

export default function Home() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState<DesignItem[]>([]);
    const isCreatingProjectRef = useRef(false);
    const {authState} = useOutletContext<AuthContext>();
    const isSignedIn = authState.isSignedIn;

    useEffect(() => {
        let active = true;
        setProjects([]);
        if (authState.isSignedIn) {
            getProjects().then((saved) => {
                if (active) setProjects((current) => [
                    ...current,
                    ...saved.filter((item) => !current.some((project) => project.id === item.id)),
                ]);
            }).catch((error) => console.error("Failed to load projects", error));
        }
        return () => { active = false; };
    }, [authState.isSignedIn, authState.userId]);

    const handleUploadComplete = async (base64: string): Promise<boolean> => {
        if(isCreatingProjectRef.current) return false;
        isCreatingProjectRef.current = true;

        try{
            const newId = Date.now().toString();
            const name = `Residence ${newId}`;

            const newItem: DesignItem = {
                id: newId,
                name,
                sourceImage: base64,
                renderedImage: null,
                timestamp: Date.now(),
            };

            const saved = await createProject({ item: newItem, visibility: "private" });
            if (!saved) {
                console.log("Failed to create project");
                return false;
            }

            setProjects((prev) => [saved, ...prev]);

            navigate(`/visualizer/${newId}`, {
                state: getVisualizerState(saved),
            });

            return true;
        } finally {
            isCreatingProjectRef.current = false;
        }

    };

    return (
        <div className="home">
            <Navbar />
            <section className="hero">
                <div className="announce">
                    <div className="dot">
                        <div className="pulse"></div>
                    </div>
                    <p>Introducing planova 2.0</p>
                </div>
                <h1>Build beautiful spaces at the speed of thoughts with planova</h1>
                <p className="subtitle">planova is an AI-powered design environment that helps you visualize, render, and ship, architectural projects faster than ever.</p>
                <div className="actions">
                    <a href="#upload" className="cta">Starting Building <ArrowRight className="icon" /></a>
                </div>
                <section id="product">
                    <Product />
                </section>
                <div id="upload" className="upload-shell">
                    <div className="grid-overlay" />
                    <div className="upload-card">
                        <div className="upload-head">
                            <div className="upload-icon">
                                <Layers className="icon" />
                            </div>
                            <h3>Upload your floor plan</h3>
                            <p>Supports JPG, PNG formats up to 10MB</p>
                        </div>
                        <Upload onComplete={handleUploadComplete} />
                    </div>
                </div>
            </section>

            <section className="projects">
                <div className="section-inner">
                    <div className="section-head">
                        <div className="copy">
                            <h2>Projects</h2>
                            <p>Your latest work and shared community projects, all in one place. </p>
                        </div>
                    </div>
                    <div className="projects-grid">

                        {isSignedIn && projects.map((project) => (
                            <ProjectCard
                                key={`private-${project.id}`}
                                project={project}
                                badge="Private"
                                to={`/visualizer/${project.id}`}
                                state={getVisualizerState(project)}
                            />
                        ))}
                        <ProjectCard
                            key={COMMUNITY_EXAMPLE.id}
                            project={COMMUNITY_EXAMPLE}
                            badge="Community"
                            to={COMMUNITY_EXAMPLE.renderedImage || COMMUNITY_EXAMPLE.sourceImage}
                            author="Planova Studio"
                            external
                        />

                    </div>
                </div>
            </section>
            <Community />
            <Footer />
        </div>
    );
}
