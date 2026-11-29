import type { Route } from "./+types/visualizer.$id";
import {Link, useLocation, useNavigate, useOutletContext} from "react-router";
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";
import {generate3DView} from "../../lib/ai.action";
import {Box, Download, RefreshCcw, Share2, X} from "lucide-react";
import Button from "../../components/ui/Button";
import {createProject, getProjectById} from "../../lib/puter.action";
import {ReactCompareSlider, ReactCompareSliderImage} from "react-compare-slider";

const VisualizerId = ({ params }: Route.ComponentProps) => {
    const { id } = params;
    const navigate = useNavigate();
    const location = useLocation();
    const locationState = (location.state ?? null) as VisualizerLocationState | null;
    const {authState} = useOutletContext<AuthContext>();
    const {userId, isSignedIn} = authState;

    const hasInitialGenerated = useRef(false);
    const routeRef = useRef<{id: typeof id; loaded: boolean}>({id, loaded: false});
    useLayoutEffect(() => {
        if (routeRef.current.id !== id) {
            routeRef.current = {id, loaded: false};
        }
    }, [id]);

    const [project, setProject] = useState<DesignItem | null>(null);
    const [isProjectLoading, setIsProjectLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);

    const [generationError, setGenerationError] = useState<string | null>(null);
    const [currentImage, setCurrentImage] = useState<string | null>(null);
    const [exportError, setExportError] = useState<string | null>(null);
    const [pendingSave, setPendingSave] = useState<DesignItem | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const savingRef = useRef(new Set<typeof routeRef.current>());

    const handleBack = () => navigate('/');

    const handleExport = async () => {
        if (!currentImage) return;
        setExportError(null);
        try {
            const response = await fetch(currentImage);
            if (!response.ok) throw new Error(`Failed to fetch image: ${response.status}`);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            try {
                const link = document.createElement("a");
                link.href = url;
                const extension = blob.type === "image/jpeg" ? "jpg" : blob.type === "image/webp" ? "webp" : "png";
                link.download = `${project?.name ?? "planova-render"}.${extension}`;
                document.body.appendChild(link);
                link.click();
                link.remove();
            } finally {
                URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error('Export failed:', error);
            setExportError('Could not export the image. Please try again.');
        }
    };

    const saveRender = useCallback(async (item: DesignItem, route = routeRef.current) => {
        if (savingRef.current.has(route)) return;
        savingRef.current.add(route);
        const isCurrent = () => routeRef.current === route;
        if (isCurrent()) setIsSaving(true);
        try {
            const saved = await createProject({item, visibility:"private"});
            if (!isCurrent()) return;
            if (!saved) {
                setPendingSave(item);
                return;
            }
            setPendingSave(null);
            setProject(saved);
            setCurrentImage(saved.renderedImage || item.renderedImage || null);
        } catch (error) {
            console.error('Saving render failed:', error);
            if (isCurrent()) setPendingSave(item);
        } finally {
            savingRef.current.delete(route);
            if (isCurrent()) setIsSaving(false);
        }
    }, []);

    const runGeneration = useCallback(async (item: DesignItem) =>{
        if(!id || routeRef.current.id !== id || item.id !== id || !item.sourceImage) return;
        const route = routeRef.current;
        const isCurrent = () => routeRef.current === route;
        try{
            setGenerationError(null);
            setIsProcessing(true);
            const result = await generate3DView({sourceImage: item.sourceImage});
            if(!result.renderedImage) throw new Error('Generation returned no image');
            if (isCurrent()) setCurrentImage(result.renderedImage);

            const updateItem = {
                ...item,
                renderedImage: result.renderedImage,
                renderedPath: result.renderedPath,
                timestamp: Date.now(),
                ownerId: item.ownerId ?? userId ?? null,
                isPublic: item.isPublic ?? false,
            }

            await saveRender(updateItem, route);
        }catch(error){
            console.error('Generation failed:', error);
            if (isCurrent()) setGenerationError('Generation failed. Please try again.');
        }finally {
            if (isCurrent()) setIsProcessing(false);
        }
    }, [id, userId, saveRender]);


    useEffect(() => {
        let isMounted = true;
        const route = routeRef.current;

        const loadProject = async () => {
            if (route.loaded) return;
            if (!id) {
                setIsProjectLoading(false);
                return;
            }

            setIsProjectLoading(true);
            setPendingSave(null);
            setIsProcessing(false);
            setIsSaving(false);
            setGenerationError(null);

            const fallbackProject: DesignItem | null = locationState?.initialImage ? {
                id,
                name: locationState.name ?? `Untitled Residence ${id}`,
                sourceImage: locationState.initialImage,
                renderedImage: locationState.initialRender ?? null,
                timestamp: Date.now(),
                ownerId: locationState.ownerId ?? userId ?? null,
                sharedBy: locationState.sharedBy ?? null,
                isPublic: Boolean(locationState.sharedBy),
            } : null;

            const fetchedProject = await getProjectById({ id });
            const resolvedProject: DesignItem | null = fetchedProject
                ? {
                    ...(fallbackProject ?? {}),
                    ...fetchedProject,
                    sourceImage: fetchedProject.sourceImage || fallbackProject?.sourceImage || "",
                    renderedImage: fetchedProject.renderedImage || fallbackProject?.renderedImage || null,
                }
                : fallbackProject;

            if (!isMounted || routeRef.current !== route) return;

            route.loaded = !!resolvedProject;
            setProject(resolvedProject);
            setCurrentImage(resolvedProject?.renderedImage || null);
            setIsProjectLoading(false);
            hasInitialGenerated.current = false;
        };


        loadProject();

        return () => {
            isMounted = false;
        };
    }, [id, isSignedIn, userId, locationState]);

    useEffect(() => {
        if (
            isProjectLoading ||
            !routeRef.current.loaded ||
            hasInitialGenerated.current ||
            project?.id !== id ||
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
    }, [id, project, isProjectLoading, runGeneration]);

    if (!id) {
        return <section className="visualizer-route"><p>This project could not be opened. Please return home and try again.</p><Link to="/">Back to home</Link></section>;
    }

    if (isProjectLoading) {
        return <section className="visualizer-route loading">Loading project...</section>;
    }

    if (!project) {
        return <section className="visualizer-route"><p>This project could not be found. Please return home and try again.</p><Link to="/">Back to home</Link></section>;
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
                                <Button size="sm" className="export" onClick={handleExport} disabled={!currentImage}>
                                    <Download className="w-4 h-4 mr-2"/> Export
                                </Button>
                                <Button size="sm" className="share" disabled>
                                    <Share2 className="w-4 h-4 mr-2"/> Share unavailable
                                </Button>
                            </div>
                        </div>
                        {exportError && <p role="alert">{exportError}</p>}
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
                        {pendingSave && (
                            <div role="alert">
                                <p>Your generated image could not be saved. Please try again.</p>
                                <Button onClick={() => { void saveRender(pendingSave); }} disabled={isProcessing || isSaving}>Retry save</Button>
                            </div>
                        )}
                    </div>

                    <div className="panel compare">
                        <div className="panel-header">
                            <div className="panel-meta">
                                <p>Comparison</p>
                                <h3>Before and After</h3>
                            </div>
                            <div className="hint">Drag to Compare</div>
                        </div>

                        <div className="compare-stage">
                            {project?.sourceImage && currentImage ?(
                                <ReactCompareSlider
                                    defaultValue={50}
                                    style={{width: '100%', height: 'auto'}}
                                    itemOne={<ReactCompareSliderImage src={project.sourceImage} alt="Before" className="compare-img"/>
                                        }
                                    itemTwo={<ReactCompareSliderImage src={currentImage} alt="After" className="compare-img"/>
                                        }
                                />
                            ) : (
                                <div className="compare-fallback">
                                    {project?.sourceImage && (
                                        <img src={project.sourceImage} alt="Before" className="compare-img" />
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                </section>

            </div>
    )
}
export default VisualizerId