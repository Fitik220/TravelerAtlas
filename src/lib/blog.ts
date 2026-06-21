import fs from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { compileMDX } from "next-mdx-remote/rsc";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  coverImage: string;
  tags: string[];
  featured: boolean;
};

export type BlogPostWithContent = BlogPost & {
  content: ReactElement;
};

const blogDirectory = path.join(process.cwd(), "src", "content", "blog");

function getPostFiles() {
  return fs
    .readdirSync(blogDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .sort();
}

function parseFrontmatterValue(value: string): string | boolean | string[] {
  const trimmed = value.trim();

  if (trimmed === "true") {
    return true;
  }

  if (trimmed === "false") {
    return false;
  }

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }

  return trimmed.replace(/^["']|["']$/g, "");
}

function parsePost(source: string, slug: string): { frontmatter: BlogPost; content: string } {
  const frontmatterMatch = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);

  if (!frontmatterMatch) {
    throw new Error(`Missing frontmatter in blog post: ${slug}`);
  }

  const rawFrontmatter = frontmatterMatch[1];
  const content = frontmatterMatch[2];
  const parsed: Record<string, string | boolean | string[]> = {};

  for (const line of rawFrontmatter.split(/\r?\n/)) {
    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1);
    parsed[key] = parseFrontmatterValue(value);
  }

  const post = {
    slug,
    title: parsed.title,
    description: parsed.description,
    date: parsed.date,
    readingTime: parsed.readingTime,
    coverImage: parsed.coverImage,
    tags: parsed.tags,
    featured: parsed.featured,
  };

  if (
    typeof post.title !== "string" ||
    typeof post.description !== "string" ||
    typeof post.date !== "string" ||
    typeof post.readingTime !== "string" ||
    typeof post.coverImage !== "string" ||
    !Array.isArray(post.tags) ||
    typeof post.featured !== "boolean"
  ) {
    throw new Error(`Invalid frontmatter schema in blog post: ${slug}`);
  }

  return {
    frontmatter: post as BlogPost,
    content,
  };
}

export function getAllPosts(): BlogPost[] {
  return getPostFiles()
    .map((file) => {
      const slug = file.replace(/\.mdx$/, "");
      const source = fs.readFileSync(path.join(blogDirectory, file), "utf8");

      return parsePost(source, slug).frontmatter;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(slug: string): Promise<BlogPostWithContent> {
  const filePath = path.join(blogDirectory, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Blog post not found: ${slug}`);
  }

  const source = fs.readFileSync(filePath, "utf8");
  const post = parsePost(source, slug);
  const { content } = await compileMDX({
    source: post.content,
    options: {
      parseFrontmatter: false,
    },
  });

  return {
    ...post.frontmatter,
    content,
  };
}
