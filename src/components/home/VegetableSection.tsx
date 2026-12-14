"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { fetchJson } from "@/lib/api";
import type { Food } from "@/types";
import VegetableCard from "./VegetableCard";

export default function VegetableSection() {
  const [vegetables, setVegetables] = useState<Food[]>([]);

  useEffect(() => {
    let active = true;

    fetchJson<Food[]>("/foods/Vegetables").then((data) => {
      if (active && data) {
        setVegetables(data);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Vegetables</h2>
        <Link
          href="/allFoods/Vegetables"
          className="text-sm text-muted-foreground hover:text-primary"
        >
          See more
        </Link>
      </div>

      <div className="my-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-[18px]">
        {vegetables.slice(0, 5).map((vegetable) => (
          <VegetableCard key={vegetable._id} vegetable={vegetable} />
        ))}
      </div>
    </section>
  );
}
