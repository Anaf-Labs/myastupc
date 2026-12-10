import helmet from "helmet";
import hpp from "hpp";

export const securityHeader = helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: true,
});

export const preventPollution = hpp();