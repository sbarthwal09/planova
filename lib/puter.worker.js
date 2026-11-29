const PROJECT_PREFIX= 'planova_project_';
const LEGACY_PROJECT_PREFIX = 'planova:project:';

const jsonError =(status, message, extra={}) => {
    return new Response(JSON.stringify({error: message, ...extra}),{
        status,
        headers:{
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    })
}

const getUserId = async (userPuter) => {
    try {
        const user = await userPuter.auth.getUser();
        return user?.uuid || null;
    } catch  {
        return null;
    }
}

router.post('/api/projects/save', async ({request, user}) => {
    try{
        const userPuter = user?.puter;
        if(!userPuter) return jsonError(401, 'Authorized failed');
        const body = await request.json();
        const project = body?.project;

        if(!project?.id || !project?.sourceImage) return jsonError(400, 'Project not found');

        const userId = await getUserId(userPuter);
        if(!userId) return jsonError(401, 'Authorized failed');

        const payload ={
            ...project,
            ownerId: userId,
            updatedAt: new Date().toISOString(),
        }

        const key = `${PROJECT_PREFIX}${project.id}`;
        await  userPuter.kv.set(key, payload);

        return {saved: true, id: project.id, project:payload};
    }catch (e) {
        return jsonError(500, 'Failed to save project', {message: e.message || 'Unknown error'});
    }
})

router.get('/api/projects/list', async ({user}) => {
    try {
        const userPuter = user?.puter;
        if (!userPuter || !await getUserId(userPuter)) return jsonError(401, 'Authorized failed');

        const [legacyRecords, records] = await Promise.all([
            userPuter.kv.list(`${LEGACY_PROJECT_PREFIX}*`, true),
            userPuter.kv.list(`${PROJECT_PREFIX}*`, true),
        ]);
        const projectsById = new Map([...legacyRecords, ...records]
            .map(({value}) => value)
            .filter((project) => project && typeof project.id === 'string')
            .map((project) => [project.id, project]));
        const projects = [...projectsById.values()]
            .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

        return { projects };
    } catch (e) {
        return jsonError(500, 'Failed to list projects', {message: e?.message || 'Unknown error'});
    }
});

router.get('/api/projects/get', async ({request, user}) => {
    try {
        const userPuter = user?.puter;
        if (!userPuter || !await getUserId(userPuter)) return jsonError(401, 'Authorized failed');

        const id = new URL(request.url).searchParams.get('id');
        if (!id) return jsonError(400, 'Project id is required');
        const project = await userPuter.kv.get(`${PROJECT_PREFIX}${id}`)
            ?? await userPuter.kv.get(`${LEGACY_PROJECT_PREFIX}${id}`);
        return {project};
    } catch (e) {
        return jsonError(500, 'Failed to get project', {message: e?.message || 'Unknown error'});
    }
});

