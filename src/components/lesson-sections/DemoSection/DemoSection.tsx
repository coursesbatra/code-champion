import type { Lesson } from "../../../types/lesson";
import { ScreenshotGallery } from "../../ScreenshotGallery";
import { SkillFile } from "../../SkillFile";
import { Checklist } from "../../ui/Checklist";
import { Lead } from "../../ui/Lead";

export function DemoSection({ lesson }: { lesson: Lesson }) {
    if (!lesson.demo) return <Lead>No preview for this lesson yet.</Lead>;
    const { intro, screenshots, skill, nextSteps } = lesson.demo;

    return (
        <>
            <Lead>{intro}</Lead>

            {screenshots.length > 0 && (
                <>
                    <h3>Preview</h3>
                    <ScreenshotGallery images={screenshots} />
                </>
            )}

            {skill && (
                <>
                    <h3>Build it with AI</h3>
                    <SkillFile skills={Array.isArray(skill) ? skill : [skill]} />
                </>
            )}

            <h3>Challenge yourself</h3>
            <Checklist items={nextSteps} />
        </>
    );
}
