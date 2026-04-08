'use client';

import { LeaveForm } from '@/components/dashboard/leave-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ApplyLeavePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/leaves">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Apply for Leave</h1>
          <p className="text-muted-foreground">Submit a new leave request</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Leave Application Form</CardTitle>
              <CardDescription>
                Fill out the form below to submit your leave request
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LeaveForm />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                Leave Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div>
                <h4 className="font-medium text-foreground mb-1">Annual Leave</h4>
                <p>Standard vacation days. Request at least 1 week in advance.</p>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-1">Sick Leave</h4>
                <p>For illness or medical appointments. Documentation may be required for extended leave.</p>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-1">Personal Leave</h4>
                <p>For personal matters. Limited to a few days per year.</p>
              </div>
              <div>
                <h4 className="font-medium text-foreground mb-1">Processing Time</h4>
                <p>Leave requests are typically processed within 1-2 business days.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Need help?</strong> Contact your manager or HR department if you have questions about leave policies.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
