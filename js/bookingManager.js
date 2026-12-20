
class BookingManager {
    constructor() {
        this.totalRooms = 5;
        this.bookings = [];
        this.dailyData = new Map();
        this.nextId = 1;
    }

    // Create separate trees for each date
    getDailyData(date) {
        if (!this.dailyData.has(date)) {
            this.dailyData.set(date, {
                intervalTrees: Array.from(
                    { length: this.totalRooms },
                    () => new IntervalTree()
                ),
                segmentTree: new SegmentTree(15),

                roomUnionTrees: Array.from(
                    { length: this.totalRooms },
                    () => new UnionTree(15)
                ),

                blockUnionTree: new UnionTree(15)
            });
        }

        return this.dailyData.get(date);
    }

    // Validate booking details
    validateBooking(room, date, start, end) {
        if (
            !Number.isInteger(room) ||
            room < 1 || room > this.totalRooms
        ) {
            return "Invalid seminar room";
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return "Invalid date";
        }

        let parsedDate = new Date(date);

        if (
            isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return "Invalid date";
        }

        if (
            !Number.isInteger(start) ||
            !Number.isInteger(end) ||
            start < 540 || end > 990 ||
            start >= end
        ) {
            return "Invalid booking time";
        }

        if (start % 30 !== 0 || end % 30 !== 0) {
            return "Select 30-minute intervals";
        }

        return null;
    }

    // Create a new booking
    addBooking(room, date, start, end, lecturer, event) {

        let error = this.validateBooking(
            room, date, start, end
        );

        if (error) {
            return { success: false, message: error };
        }

        if (!lecturer.trim() || !event.trim()) {
            return {
                success: false,
                message: "Enter lecturer and event details"
            };
        }

        let data = this.getDailyData(date);

        // Check for existing booking clashes
        let clash = data.intervalTrees[room - 1]
            .searchOverlap(start, end);

        if (clash) {
            return {
                success: false,
                message: "Seminar room is already booked",
                conflict: clash.booking
            };
        }

        // Create booking record
        let booking = {
            id: this.nextId++,
            room: room,
            date: date,
            start: start,
            end: end,
            lecturer: lecturer.trim(),
            event: event.trim(),
            duration: end - start
        };

        this.bookings.push(booking);

        // Update all three data structures
        this.updateTrees(booking);

        return {
            success: true,
            message: "Booking confirmed successfully",
            booking: booking
        };
    }

    // Update all trees
    updateTrees(booking) {
        let data = this.getDailyData(booking.date);
        let index = booking.room - 1;

        // Interval Tree
        data.intervalTrees[index].insert(
            booking.start,
            booking.end,
            booking
        );

        // Segment Tree
        data.segmentTree.updateBooking(
            booking.start,
            booking.end
        );

        // Individual room Union Tree
        data.roomUnionTrees[index].insert(
            booking.start,
            booking.end
        );

        // Entire block Union Tree
        data.blockUnionTree.insert(
            booking.start,
            booking.end
        );
    }

    // Check availability for a requested duration
    isRoomAvailable(room, date, start, end) {
        if (this.validateBooking(room, date, start, end)) {
            return false;
        }

        let data = this.getDailyData(date);

        return !data.intervalTrees[room - 1]
            .searchOverlap(start, end);
    }

    // Get all bookings for a date
    getBookings(date) {
        return this.bookings.filter(
            booking => booking.date === date
        );
    }

    // Get bookings for a specific room and date
    getRoomBookings(room, date) {
        return this.bookings.filter(
            booking => booking.room === room &&
                       booking.date === date
        );
    }

    // Cancel a booking
    cancelBooking(id) {
        let booking = this.bookings.find(
            booking => booking.id === id
        );

        if (!booking) {
            return {
                success: false,
                message: "Booking not found"
            };
        }

        this.bookings = this.bookings.filter(
            booking => booking.id !== id
        );

        // Rebuild trees for the affected date
        this.dailyData.delete(booking.date);

        this.getBookings(booking.date).forEach(
            booking => this.updateTrees(booking)
        );

        return {
            success: true,
            message: "Booking cancelled successfully"
        };
    }

    // Get occupancy at a particular time
    getOccupancy(date, time) {
        let data = this.getDailyData(date);

        return {
            occupied: data.segmentTree.getOccupancy(time),
            available: data.segmentTree.getAvailableRooms(time)
        };
    }

    // Generate individual room report
    getRoomReport(room, date) {
        let data = this.getDailyData(date);
        let tree = data.roomUnionTrees[room - 1];

        return {
            room: room,
            bookings: this.getRoomBookings(room, date).length,
            operatingMinutes: tree.getTotalDuration(),
            operatingHours: tree.getOperatingHours(),
            idleMinutes: tree.getIdleDuration(),
            utilization: tree.getUtilization()
        };
    }

    // Generate overall block report
    getBlockReport(date) {
        let data = this.getDailyData(date);

        let totalRoomMinutes = data.roomUnionTrees.reduce(
            (total, tree) => total + tree.getTotalDuration(),
            0
        );

        return {
            totalBookings: this.getBookings(date).length,

            peakOccupancy:
                data.segmentTree.getMaxOccupancy(),

            operatingMinutes:
                data.blockUnionTree.getTotalDuration(),

            operatingHours:
                data.blockUnionTree.getOperatingHours(),

            idleMinutes:
                data.blockUnionTree.getIdleDuration(),

            blockUtilization:
                data.blockUnionTree.getUtilization(),

            totalRoomMinutes: totalRoomMinutes,

            roomCapacityUtilization:
                (totalRoomMinutes / (5 * 450)) * 100
        };
    }
}
