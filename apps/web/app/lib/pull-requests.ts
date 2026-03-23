import { analyzePullRequests, mockPullRequests } from "@pullsignal/review-core";
import { fetchRepositoryPullRequests } from "./github";
import { hasGitHubRepoConfig } from "./env";

export async function getAnalyzedPullRequests() {
  if (!(await hasGitHubRepoConfig())) {
    return {
      source: "mock" as const,
      items: analyzePullRequests(mockPullRequests)
    };
  }

  try {
    const livePullRequests = await fetchRepositoryPullRequests();

    return {
      source: "github" as const,
      items: analyzePullRequests(livePullRequests)
    };
  } catch (error) {
    console.error("Falling back to mock pull requests.", error);

    return {
      source: "mock" as const,
      items: analyzePullRequests(mockPullRequests)
    };
  }
}
