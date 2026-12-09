"use client";

import dynamic from "next/dynamic";
import swaggerSpec from "../../../public/swagger.json";
import SectionLoading from "./SectionLoading";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
    ssr: false,
    loading: () => <SectionLoading label="Loading API documentation..." />,
});

export default function ApiDocumentation() {
    return <SwaggerUI spec={swaggerSpec} />;
}
