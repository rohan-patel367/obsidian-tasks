import { type App, Editor, MarkdownView, type Vault, View } from 'obsidian';
import { TaskModal } from '../Obsidian/TaskModal';
import type { Task } from '../Task/Task';
import { DateFallback } from '../DateTime/DateFallback';
import { CategoryConfigLoader } from '../Config/CategoryConfig';
import { taskFromLine } from './CreateOrEditTaskParser';

export const createOrEdit = (
    checking: boolean,
    editor: Editor,
    view: View,
    app: App,
    allTasks: Task[],
    onSaveSettings: () => Promise<void>,
) => {
    if (checking) {
        return view instanceof MarkdownView;
    }

    if (!(view instanceof MarkdownView)) {
        // Should never happen due to check above.
        return;
    }

    const path = view.file?.path;
    if (path === undefined) {
        return;
    }

    const cursorPosition = editor.getCursor();
    const lineNumber = cursorPosition.line;
    const line = editor.getLine(lineNumber);
    const task = taskFromLine({ line, path });

    const onSubmit = (updatedTasks: Task[]): void => {
        const serialized = DateFallback.removeInferredStatusIfNeeded(task, updatedTasks)
            .map((task: Task) => task.toFileLineString())
            .join('\n');
        editor.setLine(lineNumber, serialized);
    };

    // Load categories from project config, then open modal
    const loader = new CategoryConfigLoader(app.vault);
    loader.getCategoriesForPath(path).then((categoryOptions) => {
        const taskModal = new TaskModal({
            app,
            task,
            onSaveSettings,
            onSubmit,
            allTasks,
            categoryOptions,
        });
        taskModal.open();
    });
};
