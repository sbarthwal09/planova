import type { Route } from "./+types/visualizer.$id";
import {Link,  useNavigate, useOutletContext} from "react-router";
import {useCallback, useEffect, useRef, useState} from "react";
import {generate3DView} from "../../lib/ai.action";
import {Box, Download, RefreshCcw, Share2, X} from "lucide-react";
import Button from "../../components/ui/Button";
import {createProject, getProjectById} from "../../lib/puter.action";

const VisualizerId = ({ params }: Route.ComponentProps) => {
    const { id } = params;
    const navigate = useNavigate();
    const {authState} = useOutletContext<AuthContext>();
    const {userId} = authState;

    const hasInitialGenerated = useRef(false);

    const [project, setProject] = useState<DesignItem | null>(null);
    const [isProjectLoading, setIsProjectLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);

    const [generationError, setGenerationError] = useState<string | null>(null);
    const [currentImage, setCurrentImage] = useState<string | null>(null);

    const handleBack = () => navigate('/');

    const runGeneration = useCallback(async (item: DesignItem) =>{
        if(!id || !item.sourceImage) return;
        try{
            setGenerationError(null);
            setIsProcessing(true);
            const result = await generate3DView({sourceImage: item.sourceImage});
            if(!result.renderedImage) throw new Error('Generation returned no image');
            setCurrentImage(result.renderedImage);

            const updateItem = {
                ...item,
                renderedImage: result.renderedImage,
                renderedPath: result.renderedPath,
                timestamp: Date.now(),
                ownerId: item.ownerId ?? userId ?? null,
                isPublic: item.isPublic ?? false,
            }

            const saved = await createProject({item:updateItem, visibility:"private"});

            if(saved){
                setProject(saved);
                setCurrentImage(saved.renderedImage || result.renderedImage);
            }
        }catch(error){
            console.error('Generation failed:', error);
            setGenerationError('Generation failed. Please try again.');
        }finally {
            setIsProcessing(false);
        }
    }, [id, userId]);


    useEffect(() => {
        let isMounted = true;

        const loadProject = async () => {
            if (!id) {
                setIsProjectLoading(false);
                return;
            }

            setIsProjectLoading(true);

            const fetchedProject = await getProjectById({ id });

            if (!isMounted) return;

            setProject(fetchedProject);
            setCurrentImage(fetchedProject?.renderedImage || null);
            setIsProjectLoading(false);
            hasInitialGenerated.current = false;
        };


        loadProject();

        return () => {
            isMounted = false;
        };
    }, [id]);

    useEffect(() => {
        if (
            isProjectLoading ||
            hasInitialGenerated.current ||
            !project?.sourceImage
        )
            return;

        if (project.renderedImage) {
            setCurrentImage(project.renderedImage);
            hasInitialGenerated.current = true;
            return;
        }

        hasInitialGenerated.current = true;
        void runGeneration(project);
    }, [project, isProjectLoading, runGeneration]);

    if (!id) {
        return <section><p>This project could not be opened. Please return home and try again.</p><Link to="/">Back to home</Link></section>;
    }

    if (!isProjectLoading && !project) {
        return <section><p>This project could not be found. Please return home and try again.</p><Link to="/">Back to home</Link></section>;
    }

    return(
            <div className="visualizer">
                <nav className="topbar">
                    <div className="brand">
                        <Box className="logo" />
                        <span className="name">
                            Planova
                        </span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleBack} className="exit"><X className="icon"/>EXIT editor</Button>
                </nav>
                <section className="content">
                    <div className="panel">
                        <div className="panel-header">
                            <div className="panel-meta">
                                <p>Project</p>
                                <h2>{project?.name ?? `Untitled Residence ${id}`}</h2>
                                <p className="note">Created by You</p>
                            </div>
                            <div className="panel-actions">
                                <Button size="sm" className="export" disabled>
                                    <Download className="w-4 h-4 mr-2"/> Export
                                </Button>
                                <Button size="sm" className="share" disabled>
                                    <Share2 className="w-4 h-4 mr-2"/> Share unavailable
                                </Button>
                            </div>
                        </div>
                        <div className={`render-area ${isProcessing ? 'is-processing':''}`}>
                            {currentImage ? (
                                <img src={currentImage} alt="AI Render" className="render-img" />
                            ) : (
                                <div className="render-placeholder">
                                    {project?.sourceImage && (
                                        <img src={project?.sourceImage} alt="original" className="render-fallback" />
                                    )}
                                </div>
                            )}
                            {isProcessing && (
                                <div className="render-overlay">
                                    <div className="rendering-card">
                                        <RefreshCcw className="spinner" />
                                        <span className="title">Rendering...</span>
                                        <span className="subtitle">Generating your 3d visualization</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        {generationError && project && (
                            <div role="alert">
                                <p>{generationError}</p>
                                <Button onClick={() => { void runGeneration(project); }} disabled={isProcessing}>Retry</Button>
                            </div>
                        )}
                    </div>

                </section>

            </div>
    )
}
export default VisualizerId