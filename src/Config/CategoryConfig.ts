import type { Vault } from 'obsidian';

/**
 * Loads per-project category lists from project_config.json files.
 * Used to populate the category dropdown in the task edit modal.
 */
export class CategoryConfigLoader {
    private cache: Map<string, string[]> = new Map();

    constructor(private vault: Vault) {}

    async getCategoriesForPath(filePath: string): Promise<string[]> {
        const project = this.extractProjectName(filePath);
        if (!project) return [];
        if (this.cache.has(project)) return this.cache.get(project)!;
        const configPath = `Projects/${project}/project_config.json`;
        try {
            const raw = await this.vault.adapter.read(configPath);
            const config = JSON.parse(raw);
            const categories = config.categories || [];
            this.cache.set(project, categories);
            return categories;
        } catch {
            return [];
        }
    }

    private extractProjectName(path: string): string | null {
        const match = path.match(/^Projects\/([^/]+)\//);
        return match ? match[1] : null;
    }

    invalidate() {
        this.cache.clear();
    }
}
