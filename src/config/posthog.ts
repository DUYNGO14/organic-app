import { env } from "@/config/env";
import PostHog from "posthog-react-native";

const token = env.EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = env.EXPO_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

if (!token && __DEV__) {
  console.error(
    "EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

/**
 * PostHog client for the app. `null` when EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN is
 * unset, so callers use `posthog?.capture(...)`.
 *
 * @see https://posthog.com/docs/libraries/react-native
 */
export const posthog: PostHog | null = token
  ? new PostHog(token, {
      host,
      captureAppLifecycleEvents: true,
      // Log capture: only lines emitted explicitly via posthog.logger are sent.
      logs: {
        serviceName: "organic-corporate-app",
        serviceVersion: "1.0.0",
        environment: __DEV__ ? "development" : "production",
      },
      // Global error handling: uncaught JS exceptions, unhandled promise
      // rejections and console.error calls are sent as $exception events.
      errorTracking: {
        autocapture: {
          uncaughtExceptions: true,
          unhandledRejections: true,
          console: ["error"],
        },
      },
    })
  : null;

if (posthog && __DEV__) {
  posthog.debug(true);
}
