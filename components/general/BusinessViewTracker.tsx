"use client";

import { useEffect } from "react";
import { incrementBusinessViewsAction } from "@/app/actions/public-business";

export function BusinessViewTracker({ businessId }: { businessId: string }) {
  useEffect(() => {
    void incrementBusinessViewsAction(businessId);
  }, [businessId]);

  return null;
}
