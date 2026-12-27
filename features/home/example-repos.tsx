import Image from "next/image";
import Link from "next/link";

import { getRawUrl } from "@/features/github/lib/get-raw-url";
import { cn } from "@/lib/utils";

// Pinned to a commit so the thumbnails keep working if files move.
const EXAMPLES = [
  {
    owner: "opencv",
    repo: "opencv",
    label: "Photos and test images",
    commit: "16f4c7aef1524cb38dd9cfea8b82167116d648d0",
    paths: ["butterfly", "home", "aero3", "orange"].map((name) => `samples/data/${name}.jpg`),
    tileClass: "",
    imageClass: "object-cover",
  },
  {
    owner: "microsoft",
    repo: "fluentui-emoji",
    label: "Emoji artwork",
    commit: "1ffb34c752ecf5d402f04cfb4b392c77f57c54bc",
    paths: [
      "assets/Parrot/3D/parrot_3d.png",
      "assets/Cactus/3D/cactus_3d.png",
      "assets/Octopus/3D/octopus_3d.png",
      "assets/Artist palette/3D/artist_palette_3d.png",
    ],
    tileClass: "bg-muted",
    imageClass: "object-contain p-[14%]",
  },
  {
    owner: "primer",
    repo: "octicons",
    label: "Interface icons",
    commit: "29e4a4b83fd280f6bb05ac903e5ea36aa80001b7",
    paths: ["telescope", "rocket", "beaker", "git-branch"].map((name) => `icons/${name}-24.svg`),
    tileClass: "bg-muted",
    imageClass: "object-contain p-[30%] dark:invert",
  },
];

export function ExampleRepos() {
  return (
    <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-3">
      {EXAMPLES.map(({ owner, repo, label, commit, paths, tileClass, imageClass }) => (
        <li key={repo}>
          <Link
            href={`/gallery/${owner}/${repo}`}
            className="group block rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="grid grid-cols-4 gap-1 overflow-hidden rounded-md sm:grid-cols-2">
              {paths.map((path) => (
                <span key={path} className={cn("relative aspect-square", tileClass)}>
                  <Image
                    src={getRawUrl({ owner, repo, branch: commit, path })}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 25vw, 160px"
                    className={imageClass}
                  />
                </span>
              ))}
            </span>
            <span className="mt-3 block font-mono text-sm group-hover:underline group-hover:underline-offset-4">
              {owner}/{repo}
            </span>
            <span className="block text-sm text-muted-foreground">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
