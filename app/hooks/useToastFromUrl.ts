import { useAppBridge } from "@shopify/app-bridge-react";
import { useEffect } from "react";
import { useSearchParams } from "react-router";

const TOAST_MESSAGES: Record<string, string> = {
  created: "Size chart created",
  saved: "Size chart saved",
  deleted: "Size chart deleted",
  duplicated: "Size chart duplicated",
};

export const useToastFromUrl = () => {
  const shopify = useAppBridge();
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    const key = searchParams.get("toast");
    if (key && TOAST_MESSAGES[key]) {
      shopify.toast.show(TOAST_MESSAGES[key]);
      const next = new URLSearchParams(searchParams);
      next.delete("toast");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, shopify.toast]);
};
