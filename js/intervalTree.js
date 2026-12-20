
class IntervalNode {
    constructor(start, end, booking) {
        this.start = start;
        this.end = end;
        this.max = end;
        this.booking = booking;
        this.left = null;
        this.right = null;
    }
}

class IntervalTree {
    constructor() {
        this.root = null;
    }

    // Insert a new interval
    insert(start, end, booking = null) {
         // Validate operating hours
        if (start < 540 || end > 990 || start >= end) {
            throw new Error("Invalid booking time");
        }
        
        // Validate 30-minute intervals
        if (start % 30 !== 0 || end % 30 !== 0) {
            throw new Error("Select 30-minute intervals");
        }

        this.root = this.insertNode(
            this.root, start, end, booking
        );
    }

    insertNode(node, start, end, booking) {
        if (node === null) {
            return new IntervalNode(start, end, booking);
        }

        if (start < node.start) {
            node.left = this.insertNode(
                node.left, start, end, booking
            );
        } else {
            node.right = this.insertNode(
                node.right, start, end, booking
            );
        }

        node.max = Math.max(node.max, end);

        return node;
    }

    // Check whether two intervals overlap
    isOverlap(start1, end1, start2, end2) {
        return start1 < end2 && start2 < end1;
    }

    // Search for a conflicting booking
    searchOverlap(start, end) {
        let node = this.root;

        while (node !== null) {
            if (this.isOverlap(
                start, end, node.start, node.end
            )) {
                return node;
            }

            if (node.left !== null &&
                node.left.max > start) {
                node = node.left;
            } else {
                node = node.right;
            }
        }

        return null;
    }
}
