import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import MotionSection from "@/components/home/MotionSection";
import {
  getGitHubPinnedRepos,
  type PinnedRepo,
} from "@/lib/server/services/githubPinnedRepos";

/** The repo's topics, led by its main language unless a topic already names it. */
function projectTags({ primaryLanguage, topics }: PinnedRepo) {
  const language = primaryLanguage?.name;
  if (!language || topics.includes(language.toLowerCase())) return topics;
  return [language, ...topics];
}

async function ProjectList() {
  const result = await getGitHubPinnedRepos();

  if (!result.ok) {
    console.error(`Failed to load GitHub projects: ${result.message}`);
    return (
      <p className="text-sm text-foreground/70">
        Unable to load GitHub projects.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      {result.projects.map((project) => (
        <article key={project.url} className="group space-y-3">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-xl font-bold tracking-tight text-foreground underline-offset-4 group-hover:underline">
              {project.name}
            </h3>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className="-mt-1 text-foreground/70 hover:text-foreground"
                >
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.name} on GitHub`}
                  >
                    <ExternalLink className="size-5" />
                  </a>
                </Button>
              </TooltipTrigger>
              <TooltipContent>Open on GitHub</TooltipContent>
            </Tooltip>
          </div>
          {project.description && (
            <p className="max-w-3xl text-base leading-relaxed text-foreground/85">
              {project.description}
            </p>
          )}
          {projectTags(project).length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {projectTags(project).map((tag) => (
                <li key={tag}>
                  <Badge variant="secondary">{tag}</Badge>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="space-y-10" aria-busy="true" aria-label="Loading projects">
      {[0, 1].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full max-w-2xl" />
          <Skeleton className="h-4 w-2/3 max-w-xl" />
        </div>
      ))}
    </div>
  );
}

export default function ProjectsSection() {
  return (
    <MotionSection id="projects" className="scroll-mt-20 space-y-10">
      <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Projects
      </h2>
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectList />
      </Suspense>
    </MotionSection>
  );
}
