import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const handlers: Record<string, (context: any) => Promise<any>> = {};
runInNewContext(readFileSync(new URL('./puter.worker.js', import.meta.url), 'utf8'), {
    router: {
        get: (path: string, handler: typeof handlers[string]) => { handlers[path] = handler; },
        post: (path: string, handler: typeof handlers[string]) => { handlers[path] = handler; },
    },
    Response, URL,
});

const makeUser = (records: Record<string, any>) => ({
    puter: {
        auth: { getUser: vi.fn().mockResolvedValue({uuid: 'user'}) },
        kv: {
            list: vi.fn(async (pattern: string) => Object.entries(records)
                .filter(([key]) => key.startsWith(pattern.slice(0, -1)))
                .map(([key, value]) => ({key, value}))),
            get: vi.fn(async (key: string) => records[key] ?? null),
            set: vi.fn(async (key: string, value: any) => { records[key] = value; }),
        },
    },
});

describe('project lookups', () => {
    it('lists legacy and new projects once, preferring the new record', async () => {
        const user = makeUser({
            'planova:project:old': {id: 'old', timestamp: 1},
            'planova:project:both': {id: 'both', timestamp: 2, name: 'legacy'},
            'planova_project_both': {id: 'both', timestamp: 3, name: 'new'},
        });
        const result = await handlers['/api/projects/list']({user});
        expect(result.projects).toEqual([
            {id: 'both', timestamp: 3, name: 'new'},
            {id: 'old', timestamp: 1},
        ]);
    });

    it('opens legacy records and prefers new records when both exist', async () => {
        const user = makeUser({
            'planova:project:old': {id: 'old'},
            'planova:project:both': {id: 'both', name: 'legacy'},
            'planova_project_both': {id: 'both', name: 'new'},
        });
        const get = (id: string) => handlers['/api/projects/get']({user, request: {url: `https://example.com/?id=${id}`}});
        expect((await get('old')).project).toEqual({id: 'old'});
        expect((await get('both')).project).toEqual({id: 'both', name: 'new'});
        expect((await get('missing')).project).toBeNull();
    });

    it('keeps new saves discoverable and rejects unauthenticated reads', async () => {
        const user = makeUser({});
        const project = {id: 'new', sourceImage: 'image'};
        await handlers['/api/projects/save']({user, request: {json: async () => ({project})}});
        expect((await handlers['/api/projects/list']({user})).projects[0].id).toBe('new');
        expect((await handlers['/api/projects/get']({user, request: {url: 'https://example.com/?id=new'}})).project.id).toBe('new');
        expect((await handlers['/api/projects/list']({})).status).toBe(401);
        expect((await handlers['/api/projects/get']({})).status).toBe(401);
    });
});