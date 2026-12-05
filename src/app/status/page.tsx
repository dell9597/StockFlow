import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
export default function Status() {
  return (
    <>
      <PageHeader title="System status" description="ตรวจสอบการตอบสนองของแอปพลิเคชัน" />
      <Card>
        <CardContent>
          <Button asChild>
            {/* A health response is a JSON document and needs a full browser navigation. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/api/health">ตรวจสอบ API</a>
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
