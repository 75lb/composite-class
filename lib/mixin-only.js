/*
TODO: The mixin-only function removes the requirement for _initComposite but does it break support for multiple inheritance?
 */
function mixInto (TargetClass) {
  return class Composite extends TargetClass {
    children = []
    parent

    add (child) { /* TODO: Support adding multiple children.. add(child1, child2, ...) */
      if (!(Composite.isComposite(child))) throw new Error('can only add a Composite instance')
      child.parent = this
      // this._initComposite()
      this.children.push(child)
      return child
    }

    level () {
      /* TODO: use the getAncestors() iterator? */
      let count = 0
      function countParent (composite) {
        if (composite.parent) {
          count++
          countParent(composite.parent)
        }
      }
      countParent(this)
      return count
    }

    /**
    * default iteration strategy
    */
    * [Symbol.iterator] () {
      yield this
      for (const child of this.children) {
        yield * child
      }
    }

   /**
     * prints a tree using the .treeLabel() defined by each node in the tree.
     * @returns {string}
     */
    tree (depth = 0) {
      return Array.from(this).reduce((prev, curr) => {
        if (!depth || curr.level() + 1 <= depth) {
          return (prev += `${'  '.repeat(curr.level())}- ${curr.treeLabel()}\n`)
        } else {
          return prev
        }
      }, '')
    }

    treeLabel () {
      throw new Error('Please subclass Composite and add a .treeLabel() method.')
    }

    /**
     * Returns the root instance of this tree.
     * @returns {Composite}
     */
    root () {
      function getRoot (composite) {
        return composite.parent ? getRoot(composite.parent) : composite
      }
      return getRoot(this)
    }

    [Symbol.for('nodejs.util.inspect.custom')] (depth) {
      const clone = Object.assign({}, this)
      delete clone.parent
      return clone
    }

    toJSON () {
      const clone = Object.assign({}, this)
      /* Remove cicular references */
      delete clone.parent
      clone.children = this.children.map(c => c.toJSON())
      return clone
    }

    static isComposite (item) {
      return (item && item.children && item.add && item.level && item.root) !== undefined
    }
  }
}

export default mixInto
