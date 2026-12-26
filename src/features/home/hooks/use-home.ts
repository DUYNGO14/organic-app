import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getHomeContent, getHomeFeed } from "@/features/home/api/home.api";
import { homeKeys } from "@/features/home/hooks/home.keys";

export function useHome() {
  const content = useQuery({ queryKey: homeKeys.content(), queryFn: getHomeContent, staleTime: 60_000 });
  const feed = useInfiniteQuery({
    queryKey: homeKeys.feed(), queryFn: ({ pageParam }) => getHomeFeed(pageParam), initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined, staleTime: 60_000,
  });
  return { content, feed };
}
