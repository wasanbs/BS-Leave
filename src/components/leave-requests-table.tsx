
"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Trash2, ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, FileUp, Search, ChevronDown, Pencil, ArrowUp, ArrowDown } from "lucide-react";
import type { LeaveRequest, Employee, User } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { deleteLeaveRequest } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LeaveRequestModal } from "./leave-request-modal";


interface LeaveRequestsTableProps {
  initialRequests: LeaveRequest[];
  isAdmin: boolean;
  currentUserName: string;
  allEmployees: Employee[];
}

type SortKey = keyof LeaveRequest | 'employeeName';
type SortDirection = "asc" | "desc";

const ITEMS_PER_PAGE = 10;

export function LeaveRequestsTable({
  initialRequests,
  isAdmin,
  currentUserName,
  allEmployees
}: LeaveRequestsTableProps) {
  const [requests, setRequests] = useState(initialRequests);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmployee, setFilterEmployee] = useState("all");
  const [filterLeaveType, setFilterLeaveType] = useState("all");
  const [filterYear, setFilterYear] = useState<string>("all");
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>('startDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const { toast } = useToast();

  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [requestToEdit, setRequestToEdit] = useState<LeaveRequest | null>(null);
  const currentUser = allEmployees.find(e => e.name === currentUserName);

  useEffect(() => {
    setRequests(initialRequests);
    setCurrentPage(1);
  }, [initialRequests]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };
  
  const availableYears = useMemo(() => {
    const years = new Set(
      initialRequests.map((req) => new Date(req.startDate).getFullYear())
    );
    return Array.from(years).sort((a, b) => b - a);
  }, [initialRequests]);

  const uniqueEmployeeNames = useMemo(() => {
    const names = new Set(initialRequests.map(req => req.employeeName));
    return Array.from(names).sort();
  }, [initialRequests]);

  const sortedRequests = useMemo(() => {
    const tempRequests = [...requests];
    
    if (sortKey) {
       tempRequests.sort((a, b) => {
        const valA = a[sortKey as keyof LeaveRequest];
        const valB = b[sortKey as keyof LeaveRequest];

        if (valA === undefined || valB === undefined) return 0;
        
        let comparison = 0;
        if (typeof valA === 'string' && typeof valB === 'string') {
          if (sortKey === 'startDate' || sortKey === 'endDate') {
             comparison = new Date(valA).getTime() - new Date(valB).getTime();
          } else {
             comparison = valA.localeCompare(valB);
          }
        } else if (typeof valA === 'number' && typeof valB === 'number') {
            comparison = valA - valB;
        }

        return sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return tempRequests;
  }, [requests, sortKey, sortDirection]);

  const filteredRequests = useMemo(() => {
    let tempRequests = [...sortedRequests];
    
    if (!isAdmin) {
      tempRequests = tempRequests.filter(req => req.employeeName === currentUserName);
    }
    
    if (isAdmin && filterEmployee !== "all") {
      tempRequests = tempRequests.filter(req => req.employeeName === filterEmployee);
    }
    
    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      tempRequests = tempRequests.filter(req =>
        Object.values(req).some(value =>
          String(value).toLowerCase().includes(lowercasedTerm)
        )
      );
    }

    if (filterLeaveType !== "all") {
      tempRequests = tempRequests.filter(req => req.leaveType === filterLeaveType);
    }
    
    if (filterYear !== "all") {
        tempRequests = tempRequests.filter(req => new Date(req.startDate).getFullYear().toString() === filterYear);
    }
    
    if (filterMonth !== "all") {
        tempRequests = tempRequests.filter(req => (new Date(req.startDate).getMonth() + 1).toString() === filterMonth);
    }

    if (showDateFilter && filterStartDate && filterEndDate) {
      const start = new Date(filterStartDate);
      const end = new Date(filterEndDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
          tempRequests = tempRequests.filter((req) => {
            const reqDate = new Date(req.startDate);
            if (isNaN(reqDate.getTime())) return false;
            return reqDate >= start && reqDate <= end;
          });
      }
    }

    return tempRequests;
  }, [sortedRequests, searchTerm, filterEmployee, filterLeaveType, filterYear, filterMonth, filterStartDate, filterEndDate, showDateFilter, isAdmin, currentUserName]);
  
  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);

  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredRequests.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredRequests, currentPage]);

  const handleDelete = async (id: string) => {
    toast({ title: "กำลังลบข้อมูล..." });
    const result = await deleteLeaveRequest(id);
    if (result.success) {
      toast({ title: "สำเร็จ", description: result.message });
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } else {
      toast({
        variant: "destructive",
        title: "ผิดพลาด",
        description: result.message,
      });
    }
  };
  
  const handleEdit = (request: LeaveRequest) => {
    setRequestToEdit(request);
    setEditModalOpen(true);
  }

  const handleExport = () => {
    if (filteredRequests.length === 0) {
      toast({
        variant: "destructive",
        title: "ไม่มีข้อมูลให้ Export",
        description: "กรุณาปรับตัวกรองเพื่อแสดงข้อมูล",
      });
      return;
    }

    toast({ title: "กำลัง Export ข้อมูล..." });

    try {
      const headers = [
        "ID", "Employee Name", "Employee Email", "Leave Type", 
        "Start Date", "End Date", "Period", "Duration", "Status"
      ];
      
      const csvRows = [
        headers.join(','), 
        ...filteredRequests.map(req => [
            `"${req.id}"`,
            `"${req.employeeName}"`,
            `"${req.employeeEmail}"`,
            `"${req.leaveType}"`,
            `"${req.startDate}"`,
            `"${req.endDate}"`,
            `"${req.period}"`,
            req.duration,
            `"${req.status}"`
        ].join(','))
      ];
      
      const csvContent = csvRows.join('\n');
      const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `leave-requests-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Export สำเร็จ!",
        description: `ไฟล์ CSV ของคุณ (${filteredRequests.length} รายการ) กำลังจะถูกดาวน์โหลด`,
      });
    } catch {
       toast({
        variant: "destructive",
        title: "Export ไม่สำเร็จ",
        description: "เกิดข้อผิดพลาดในการสร้างไฟล์ CSV",
      });
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterEmployee("all");
    setFilterLeaveType("all");
    setFilterYear("all");
    setFilterMonth("all");
    setFilterStartDate("");
    setFilterEndDate("");
    setCurrentPage(1);
    toast({
        title: "ล้างตัวกรองแล้ว",
        description: "กลับสู่การแสดงผลเริ่มต้น",
      });
  }

  const renderSortArrow = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDirection === 'asc' ? <ArrowUp className="ml-2 h-4 w-4" /> : <ArrowDown className="ml-2 h-4 w-4" />;
  };

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-primary text-center">
          ประวัติการลาทั้งหมด
        </CardTitle>
        <CardDescription className="text-center">
          แสดงและจัดการข้อมูลวันลาของพนักงาน
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="grid gap-2 sm:col-span-2 lg:col-span-4">
              <Label htmlFor="search-term">ค้นหาทั่วไป</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search-term"
                  placeholder="ค้นหาทุกอย่าง..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="filter-leave-type">ประเภทการลา</Label>
              <Select value={filterLeaveType} onValueChange={setFilterLeaveType}>
                <SelectTrigger id="filter-leave-type">
                  <SelectValue placeholder="เลือกประเภท" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกประเภท</SelectItem>
                  <SelectItem value="ลาพักร้อน">ลาพักร้อน</SelectItem>
                  <SelectItem value="ลากิจ">ลากิจ</SelectItem>
                  <SelectItem value="ลาป่วย">ลาป่วย</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="filter-year">ปี</Label>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger id="filter-year">
                  <SelectValue placeholder="เลือกปี" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกปี</SelectItem>
                  {availableYears.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year + 543}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="filter-month">เดือน</Label>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger id="filter-month">
                  <SelectValue placeholder="เลือกเดือน" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ทุกเดือน</SelectItem>
                  <SelectItem value="1">มกราคม</SelectItem>
                  <SelectItem value="2">กุมภาพันธ์</SelectItem>
                  <SelectItem value="3">มีนาคม</SelectItem>
                  <SelectItem value="4">เมษายน</SelectItem>
                  <SelectItem value="5">พฤษภาคม</SelectItem>
                  <SelectItem value="6">มิถุนายน</SelectItem>
                  <SelectItem value="7">กรกฎาคม</SelectItem>
                  <SelectItem value="8">สิงหาคม</SelectItem>
                  <SelectItem value="9">กันยายน</SelectItem>
                  <SelectItem value="10">ตุลาคม</SelectItem>
                  <SelectItem value="11">พฤศจิกายน</SelectItem>
                  <SelectItem value="12">ธันวาคม</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDateFilter(!showDateFilter)}
              className="w-full sm:w-auto"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />{" "}
              {showDateFilter ? "ซ่อน" : "ระบุช่วงวัน"}
            </Button>
            {isAdmin && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleExport}
                className="w-full sm:w-auto"
              >
                <FileUp className="mr-2 h-4 w-4" /> Export
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="w-full sm:w-auto"
            >
              <X className="mr-2 h-4 w-4" /> ล้างตัวกรอง
            </Button>
          </div>
        </div>

        {showDateFilter && (
            <div className="flex flex-col sm:flex-row items-end gap-4 mb-6 p-4 border rounded-lg bg-muted/50">
                <div className="grid gap-2 w-full sm:w-auto">
                    <Label htmlFor="filter-start-date">จากวันที่</Label>
                    <Input 
                    id="filter-start-date"
                    type="date"
                    value={filterStartDate}
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    className="h-9"
                    />
                </div>
                <div className="grid gap-2 w-full sm:w-auto">
                    <Label htmlFor="filter-end-date">ถึงวันที่</Label>
                    <Input 
                    id="filter-end-date"
                    type="date"
                    value={filterEndDate}
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    min={filterStartDate}
                    className="h-9"
                    />
                </div>
            </div>
        )}
        {/* Desktop Table View */}
        <div className="overflow-x-auto rounded-lg border hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                 <TableHead className="text-center whitespace-nowrap">
                    {isAdmin ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                               <Button variant="ghost" className="h-8">
                                    ชื่อพนักงาน
                                    <ChevronDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                            <DropdownMenuCheckboxItem
                                checked={filterEmployee === "all"}
                                onCheckedChange={() => setFilterEmployee("all")}
                            >
                                พนักงานทุกคน
                            </DropdownMenuCheckboxItem>
                            {uniqueEmployeeNames.map((name) => (
                                <DropdownMenuCheckboxItem
                                key={name}
                                checked={filterEmployee === name}
                                onCheckedChange={() => setFilterEmployee(name)}
                                >
                                {name}
                                </DropdownMenuCheckboxItem>
                            ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <span>ชื่อพนักงาน</span>
                    )}
                 </TableHead>
                <TableHead className="text-center">อีเมล</TableHead>
                <TableHead className="text-center whitespace-nowrap cursor-pointer" onClick={() => handleSort('leaveType')}>
                    <div className="flex items-center justify-center">
                        ประเภทการลา {renderSortArrow('leaveType')}
                    </div>
                </TableHead>
                <TableHead className="text-center whitespace-nowrap cursor-pointer" onClick={() => handleSort('startDate')}>
                     <div className="flex items-center justify-center">
                        วันที่เริ่มต้น {renderSortArrow('startDate')}
                    </div>
                </TableHead>
                <TableHead className="text-center whitespace-nowrap cursor-pointer" onClick={() => handleSort('endDate')}>
                    <div className="flex items-center justify-center">
                        วันที่สิ้นสุด {renderSortArrow('endDate')}
                    </div>
                </TableHead>
                <TableHead className="text-center whitespace-nowrap">ช่วงเวลา</TableHead>
                <TableHead className="text-center whitespace-nowrap cursor-pointer" onClick={() => handleSort('duration')}>
                    <div className="flex items-center justify-center">
                        จำนวนวัน {renderSortArrow('duration')}
                    </div>
                </TableHead>
                <TableHead className="text-center whitespace-nowrap cursor-pointer" onClick={() => handleSort('status')}>
                    <div className="flex items-center justify-center">
                        สถานะ {renderSortArrow('status')}
                    </div>
                </TableHead>
                {isAdmin && <TableHead className="text-center whitespace-nowrap">จัดการ</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRequests.length > 0 ? (
                paginatedRequests.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium text-center">
                      {req.employeeName} 
                      {req.isResigned && <Badge variant="destructive" className="ml-2">ลาออก</Badge>}
                    </TableCell>
                    <TableCell className="text-center">{req.employeeEmail || "-"}</TableCell>
                    <TableCell className="text-center">{req.leaveType}</TableCell>
                    <TableCell className="text-center">{new Date(req.startDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}</TableCell>
                    <TableCell className="text-center">{new Date(req.endDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}</TableCell>
                    <TableCell className="text-center">{req.period}</TableCell>
                    <TableCell className="text-center">{req.duration}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="bg-green-100 text-green-800">{req.status}</Badge>
                    </TableCell>
                    {isAdmin && <TableCell className="text-center">
                         <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80" onClick={() => handleEdit(req)}>
                           <Pencil className="h-4 w-4" />
                         </Button>
                         <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
                              <AlertDialogDescription>
                                คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้? การกระทำนี้ไม่สามารถย้อนกลับได้
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(req.id)}>
                                ยืนยัน
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 9 : 8} className="text-center h-24">
                    ไม่พบข้อมูลตามตัวกรองที่เลือก
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Card View */}
        <div className="grid gap-4 md:hidden">
            {paginatedRequests.length > 0 ? (
                paginatedRequests.map((req) => (
                    <Card key={req.id} className="w-full">
                        <CardHeader className="p-4 flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-base">{req.employeeName}</CardTitle>
                                <CardDescription>{req.employeeEmail}</CardDescription>
                            </div>
                            {isAdmin && (
                                <div className="flex items-center">
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => handleEdit(req)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>ยืนยันการลบ</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(req.id)}>
                                                    ยืนยัน
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            )}
                        </CardHeader>
                        <CardContent className="p-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <div>
                                <p className="text-muted-foreground">ประเภท</p>
                                <p className="font-semibold">{req.leaveType}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">ช่วงเวลา</p>
                                <p className="font-semibold">{req.period}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">วันที่</p>
                                <p className="font-semibold">{new Date(req.startDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })} - {new Date(req.endDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">ระยะเวลา</p>
                                <p className="font-semibold">{req.duration} วัน</p>
                            </div>
                             <div className="col-span-2">
                                <p className="text-muted-foreground">สถานะ</p>
                                <Badge variant="secondary" className="bg-green-100 text-green-800 font-semibold">{req.status}</Badge>
                            </div>
                        </CardContent>
                    </Card>
                ))
            ) : (
                <div className="text-center text-muted-foreground py-10">
                    ไม่พบข้อมูลตามตัวกรองที่เลือก
                </div>
            )}
        </div>
      </CardContent>
      <CardFooter>
        <div className="flex items-center justify-between w-full text-xs text-muted-foreground">
            <div>
                แสดง {paginatedRequests.length > 0 ? ((currentPage - 1) * ITEMS_PER_PAGE) + 1 : 0}-{(Math.min(currentPage * ITEMS_PER_PAGE, filteredRequests.length))} จาก {filteredRequests.length} รายการ
            </div>
            <div className="flex items-center gap-2">
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">ก่อนหน้า</span>
                </Button>
                <span className="whitespace-nowrap">หน้า {currentPage} จาก {totalPages > 0 ? totalPages : 1}</span>
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                >
                    <span className="hidden sm:inline">ถัดไป</span>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
      </CardFooter>
    </Card>
    {isAdmin && currentUser && (
        <LeaveRequestModal
          isOpen={isEditModalOpen}
          setIsOpen={setEditModalOpen}
          currentUser={currentUser as User}
          isAdmin={isAdmin}
          allEmployees={allEmployees}
          requestToEdit={requestToEdit}
        />
      )}
    </>
  );
}
