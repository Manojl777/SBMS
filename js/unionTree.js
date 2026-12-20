
class UnionTree {
    constructor(size = 15) {
        this.size = size;
        this.cover = new Array(4 * size).fill(0);
        this.length = new Array(4 * size).fill(0);
    }

    // Insert a booking interval
    insert(start, end) {
        if (
            start < 540 || end > 990 ||
            start >= end ||
            start % 30 !== 0 || end % 30 !== 0
        ) {
            throw new Error("Invalid booking time");
        }

        let left = (start - 540) / 30;
        let right = (end - 540) / 30 - 1;

        this.update(
            1, 0, this.size - 1, left, right
        );
    }

    // Update covered intervals
    update(node, start, end, left, right) {

        // No overlap
        if (right < start || left > end) {
            return;
        }

        // Complete overlap
        if (left <= start && end <= right) {
            this.cover[node]++;
        } else {

            let mid = Math.floor((start + end) / 2);

            this.update(
                2 * node, start, mid, left, right
            );

            this.update(
                2 * node + 1, mid + 1, end, left, right
            );
        }

        // Calculate covered duration
        if (this.cover[node] > 0) {
            this.length[node] = (end - start + 1) * 30;
        } else if (start === end) {
            this.length[node] = 0;
        } else {
            this.length[node] =
                this.length[2 * node] +
                this.length[2 * node + 1];
        }
    }

    // Total covered duration in minutes
    getTotalDuration() {
        return this.length[1];
    }

    // Total operating duration in hours
    getOperatingHours() {
        return this.getTotalDuration() / 60;
    }

    // Unoccupied duration in minutes
    getIdleDuration() {
        return this.size * 30 - this.getTotalDuration();
    }

    // Utilization percentage
    getUtilization() {
        return (
            this.getTotalDuration() /
            (this.size * 30)
        ) * 100;
    }
}
