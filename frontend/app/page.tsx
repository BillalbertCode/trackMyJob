"use client"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { ApplicationFormDialog} from "./applications/components/createApplication";

export default function Home() {

  const [data, setData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getData = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications`);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const result = await res.text();
      console.log(result);
      setData(result);
      setError(null);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err instanceof Error ? err.message : "Error fetching data");
      setData(null);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-end justify-center py-32 px-16 bg-white dark:bg-black sm:items-start">

          <Card>
            <CardHeader>
              <CardTitle>
                API Response
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data}
              {error && <div className="text-red-500">{error}</div>}
            </CardContent>
            <CardFooter>
              <Button variant="default" onClick={getData} >Click to API</Button>
            </CardFooter>
          </Card>
          <ApplicationFormDialog/>
      </main>
    </div>
  );
}
