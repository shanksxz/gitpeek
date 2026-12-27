import { ExampleRepos } from "@/features/home/example-repos";
import { RecentRepos } from "@/features/home/recent-repos";
import { UrlInput } from "@/features/home/url-input";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14 md:px-6 md:py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
        See every image in any repo
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-muted-foreground md:text-lg">
        Paste a public GitHub repo and browse all its images in one place, without clicking through
        folders.
      </p>
      <div className="mt-8">
        <UrlInput />
      </div>
      <RecentRepos />
      <section aria-labelledby="examples-heading" className="mt-16 md:mt-20">
        <h2 id="examples-heading" className="mb-5 font-medium">
          Or start with one of these
        </h2>
        <ExampleRepos />
      </section>
    </div>
  );
}
