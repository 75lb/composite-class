/*☭
## composite-class

An isomorphic, load-anywhere JavaScript class for building [composite structures](https://en.wikipedia.org/wiki/Composite_pattern). Suitable for use as a super class or mixin.

- **Type:** `package`
- **Module type:** Javascript
- **Supported runtimes:** Node.Js version >= 12.20

#### Example

```js
import Composite from 'composite-class'
const composite = new Composite()
```
࿕
id: Something
*/

const _children = new WeakMap()

class Composite {
  /* instance properties, not getters as they are not enumerable */
  children = []
  parent

  // get children () {
  //   if (_children.has(this)) {
  //     return _children.get(this)
  //   } else {
  //     _children.set(this, [])
  //     return _children.get(this)
  //   }
  // }

  // set children (val) {
  //   _children.set(this, val)
  // }

  /*☭
  ### composite.add (child)

  Add a child.

  - **Returns:** `Composite`

  ¬
    Param
    Type
    Description
  ¬
    child
    `Composite`
    The child node to add
  ¬
  */
  add (child) { /* TODO: Support adding multiple children.. add(child1, child2, ...) */
    child._initComposite()
    if (!(Composite.isComposite(child))) throw new Error('can only add a Composite instance')
    child.parent = this
    this._initComposite()
    this.children.push(child)
    return child
  }

  /**
   * @param {Composite} child - the child node to prepend
   * @returns {Composite}
   */
  prepend (child) {
    if (!(Composite.isComposite(child))) throw new Error('can only prepend a Composite instance')
    child.parent = this
    this._initComposite()
    this.children.unshift(child)
    return child
  }

  /**
   * @param {Composite} child - the child node to remove
   * @returns {Composite}
   */
  remove (child) {
    this._initComposite()
    return this.children.splice(this.children.indexOf(child), 1)
  }

  /**
   * depth level in the tree, 0 being root.
   * @returns {number}
   */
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
   * The number of nodes in the tree including the parent.
   *
   * @returns {number}
   */
  /* TODO: does this method name make it clear it only counts the descendents not the ancestors?  */
  getNodeCount () {
    return Array.from(this).length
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

  /**
   * default iteration strategy
   */
  * [Symbol.iterator] () {
    this._initComposite()
    yield this
    for (const child of this.children) {
      yield * child
    }
  }

  /**
   * Used by node's `util.inspect`. Deletes the `parent` property to prevent the console.log output becoming extremely cluttered.
   */
  [Symbol.for('nodejs.util.inspect.custom')] (depth) {
    const clone = Object.assign({}, this)
    delete clone.parent
    return clone
  }

  * getAncestors () {
    let parent = this.parent
    while (parent) {
      yield parent
      parent = parent.parent
    }
  }

  /* Required because Composite behaviour can be mixed into a target class, instances of which will not have `children` set by default. */
  /* TODO: make this private, or a Symbol, some non-enumerable not visible to the user */
  /* TODO: remove this requirement.. could it be executed by a Proxy wrapper on set of root.id or similar? */
  _initComposite () {
    this.children = this.children || []
  }

  toJSON () {
    const clone = Object.assign({}, this)
    /* Remove cicular references */
    delete clone.parent
    clone.children = this.children.map(c => c.toJSON())
    return clone
  }

  /*
  Composite.mixInto (TargetClass)

  Updates an existing class, whereas mixin-only creates a new class.

  TODO: Update this mixin function so it doesn't require the user to call _initComposite. The challenge is to copy the class field `children` property over to the TargetClass. See https://chat.qwen.ai/c/91669a7a-5e62-4108-a3cb-d312a76734e3

   Params
     TargetClass | object | The target class (or constructor function) to receive the state machine behaviour.
   */
  static mixInto (TargetClass) {
    // TargetClass = class extends TargetClass {
    //   children = []
    // }
    // for (const name of ['children', '_initComposite', 'add', 'prepend', 'remove', 'level', 'getNodeCount', 'tree', 'treeLabel', 'root', Symbol.for('nodejs.util.inspect.custom'), 'getAncestors', Symbol.iterator, 'toJSON']) {

    function getFirstInPrototypeChain (Cls, name) {
      if (Object.hasOwn(Cls.prototype, name)) {
        return Object.getOwnPropertyDescriptor(Cls.prototype, name)
      } else {
        return getFirstInPrototypeChain(Object.getPrototypeOf(Cls), name)
      }
    }

    for (const name of ['_initComposite', 'add', 'prepend', 'remove', 'level', 'getNodeCount', 'tree', 'treeLabel', 'root', Symbol.for('nodejs.util.inspect.custom'), 'getAncestors', Symbol.iterator, 'toJSON']) {
      /* If */
      const sourceMethod = getFirstInPrototypeChain(this, name)
      if (sourceMethod) {
        if (TargetClass.prototype === undefined) {
          throw new Error('can only mixInto a class') // TODO: use typical.isClass?
          // Object.defineProperty(TargetClass, name, sourceMethod)
        } else {
          if (TargetClass.prototype[name] === undefined) {
            Object.defineProperty(TargetClass.prototype, name, sourceMethod)
          } else {
            console.error('[mixInto] Target method already exists, skipping: ' + name)
          }
        }
      } else {
        console.error(`[Composite.mixInto] Method not found on class/object "${this.name}": `, name)
      }
    }
    /* Required for the mixInto to work correct from a subclass */
    /* TODO: support mixInto and isComposite overwrites? */
    Object.defineProperty(TargetClass, 'mixInto', Object.getOwnPropertyDescriptor(Composite, 'mixInto'))
    Object.defineProperty(TargetClass, 'isComposite', Object.getOwnPropertyDescriptor(Composite, 'isComposite'))
    return TargetClass
  }

  /* Using duck-typing as instanceof is not guaranteed */
  static isComposite (item) {
    return (item && item.children && item.add && item.level && item.root) !== undefined
  }
}

export default Composite
